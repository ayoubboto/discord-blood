/*
 * Minimal C ABI shim for the official Xiph.Org libopus shared library.
 *
 * No codec or cryptography is implemented here. The shim dynamically loads the installed
 * official libopus shared library, validates its exported symbols, owns a bounded table of
 * isolated per-provider-layer 48 kHz stereo encoder/decoder contexts, and marshals PCM/Opus
 * buffers into caller-provided Blood slices. Contexts are destroyed on layer shutdown.
 *
 * The declarations match the public libopus 1.6.1 API in include/opus.h (BSD).
 */
#include <stdint.h>
#include <stddef.h>
#include <string.h>

#ifdef _WIN32
#define WIN32_LEAN_AND_MEAN
#include <windows.h>
typedef HMODULE bopus_lib_handle;
static bopus_lib_handle g_lib = NULL;
static int bopus_load_library(const char* path) {
    g_lib = LoadLibraryA(path);
    return g_lib ? 0 : -1;
}
static void* bopus_get_symbol(const char* name) {
    return g_lib ? (void*)GetProcAddress(g_lib, name) : NULL;
}
static void bopus_unload_library(void) {
    if (g_lib) {
        FreeLibrary(g_lib);
        g_lib = NULL;
    }
}
#else
#include <dlfcn.h>
typedef void* bopus_lib_handle;
static bopus_lib_handle g_lib = NULL;
static int bopus_load_library(const char* path) {
    g_lib = dlopen(path, RTLD_NOW | RTLD_LOCAL);
    return g_lib ? 0 : -1;
}
static void* bopus_get_symbol(const char* name) {
    return g_lib ? dlsym(g_lib, name) : NULL;
}
static void bopus_unload_library(void) {
    if (g_lib) {
        dlclose(g_lib);
        g_lib = NULL;
    }
}
#endif

/* Process-wide serialization for the native shim's global library/context/session tables.
 * The Blood provider layers also serialize their own calls with a Shared mutex; this lock makes
 * multiple provider layers or worker threads sharing the same native library safe as well. */
#ifdef _WIN32
static volatile LONG g_bopus_lock = 0;
static void bopus_lock_acquire(void) {
    while (InterlockedCompareExchange(&g_bopus_lock, 1, 0) != 0) {
        Sleep(0);
    }
}
static void bopus_lock_release(void) {
    InterlockedExchange(&g_bopus_lock, 0);
}
#else
#include <sched.h>
static volatile int g_bopus_lock = 0;
static void bopus_lock_acquire(void) {
    while (__sync_lock_test_and_set(&g_bopus_lock, 1) != 0) {
        sched_yield();
    }
}
static void bopus_lock_release(void) {
    __sync_lock_release(&g_bopus_lock);
}
#endif

typedef struct OpusEncoder OpusEncoder;
typedef struct OpusDecoder OpusDecoder;

typedef OpusEncoder* (*fn_encoder_create)(int, int, int, int*);
typedef void (*fn_encoder_destroy)(OpusEncoder*);
typedef int (*fn_encoder_ctl)(OpusEncoder*, int, ...);
typedef int (*fn_encode)(OpusEncoder*, const int16_t*, int, uint8_t*, int);
typedef OpusDecoder* (*fn_decoder_create)(int, int, int*);
typedef void (*fn_decoder_destroy)(OpusDecoder*);
typedef int (*fn_decoder_ctl)(OpusDecoder*, int, ...);
typedef int (*fn_decode)(OpusDecoder*, const uint8_t*, int, int16_t*, int, int);
typedef const char* (*fn_get_version_string)(void);

static fn_encoder_create p_encoder_create;
static fn_encoder_destroy p_encoder_destroy;
static fn_encoder_ctl p_encoder_ctl;
static fn_encode p_encode;
static fn_decoder_create p_decoder_create;
static fn_decoder_destroy p_decoder_destroy;
static fn_decoder_ctl p_decoder_ctl;
static fn_decode p_decode;
static fn_get_version_string p_get_version_string;

#define BOPUS_MAX_PATH_BYTES 1023
#define BOPUS_MAX_CONTEXTS 64
#define BOPUS_APPLICATION_AUDIO 2049
#define BOPUS_SET_BITRATE_REQUEST 4002
#define BOPUS_RESET_STATE 4028

typedef struct {
    int in_use;
    uint32_t generation;
    OpusEncoder* encoder;
    OpusDecoder* decoder;
} bopus_context;

static bopus_context g_contexts[BOPUS_MAX_CONTEXTS];
static int g_refs = 0;
static char g_loaded_path[1024];

static bopus_context* bopus_resolve(uint64_t token) {
    if (token == 0ULL) {
        return NULL;
    }
    uint32_t idx = (uint32_t)((token & 0xffffffffu) - 1u);
    uint32_t gen = (uint32_t)(token >> 32);
    if (idx >= BOPUS_MAX_CONTEXTS) {
        return NULL;
    }
    bopus_context* ctx = &g_contexts[idx];
    if (!ctx->in_use || ctx->generation != gen) {
        return NULL;
    }
    return ctx;
}

static void bopus_destroy_context(bopus_context* ctx) {
    if (ctx->decoder) {
        p_decoder_destroy(ctx->decoder);
        ctx->decoder = NULL;
    }
    if (ctx->encoder) {
        p_encoder_destroy(ctx->encoder);
        ctx->encoder = NULL;
    }
    ctx->in_use = 0;
}

static int bopus_load_symbol(void* target, size_t target_size, const char* name) {
    void* sym = bopus_get_symbol(name);
    if (!sym || target_size != sizeof(void*)) {
        return 0;
    }
    memcpy(target, &sym, sizeof(void*));
    return 1;
}

#define BOPUS_LOAD(field, name) \
    do { \
        if (!bopus_load_symbol(&(field), sizeof(field), name)) { \
            bopus_unload_library(); \
            g_loaded_path[0] = '\0'; \
            return -2; \
        } \
    } while (0)

static int bopus_acquire_locked(const uint8_t* path, size_t len) {
    if (!path || len == 0 || len > BOPUS_MAX_PATH_BYTES) {
        return -3;
    }
    if (g_refs > 0) {
        if (strlen(g_loaded_path) != len || memcmp(g_loaded_path, path, len) != 0) {
            return -4;
        }
        g_refs += 1;
        return 0;
    }
    char path_buf[BOPUS_MAX_PATH_BYTES + 1];
    memcpy(path_buf, path, len);
    path_buf[len] = '\0';
    if (bopus_load_library(path_buf) != 0) {
        return -1;
    }
    BOPUS_LOAD(p_encoder_create, "opus_encoder_create");
    BOPUS_LOAD(p_encoder_destroy, "opus_encoder_destroy");
    BOPUS_LOAD(p_encoder_ctl, "opus_encoder_ctl");
    BOPUS_LOAD(p_encode, "opus_encode");
    BOPUS_LOAD(p_decoder_create, "opus_decoder_create");
    BOPUS_LOAD(p_decoder_destroy, "opus_decoder_destroy");
    BOPUS_LOAD(p_decoder_ctl, "opus_decoder_ctl");
    BOPUS_LOAD(p_decode, "opus_decode");
    BOPUS_LOAD(p_get_version_string, "opus_get_version_string");
    memset(g_contexts, 0, sizeof(g_contexts));
    memcpy(g_loaded_path, path_buf, len + 1);
    g_refs = 1;
    return 0;
}

static int bopus_release_locked(void) {
    if (g_refs <= 0) {
        return -1;
    }
    g_refs -= 1;
    if (g_refs == 0) {
        for (int i = 0; i < BOPUS_MAX_CONTEXTS; ++i) {
            if (g_contexts[i].in_use) {
                bopus_destroy_context(&g_contexts[i]);
            }
        }
        bopus_unload_library();
        g_loaded_path[0] = '\0';
    }
    return 0;
}

static int bopus_is_loaded_locked(void) {
    return g_refs > 0 && g_lib != NULL ? 1 : 0;
}

static int bopus_context_open_locked(uint64_t* out_token) {
    if (!out_token) return -2;
    *out_token = 0ULL;
    if (g_refs <= 0 || !g_lib) return -1;
    for (uint32_t i = 0; i < BOPUS_MAX_CONTEXTS; ++i) {
        if (!g_contexts[i].in_use) {
            int err = 0;
            OpusEncoder* enc = p_encoder_create(48000, 2, BOPUS_APPLICATION_AUDIO, &err);
            if (!enc || err != 0) {
                if (enc) p_encoder_destroy(enc);
                return -5;
            }
            err = 0;
            OpusDecoder* dec = p_decoder_create(48000, 2, &err);
            if (!dec || err != 0) {
                if (dec) p_decoder_destroy(dec);
                p_encoder_destroy(enc);
                return -5;
            }
            (void)p_encoder_ctl(enc, BOPUS_SET_BITRATE_REQUEST, 96000);
            uint32_t gen = g_contexts[i].generation + 1u;
            if (gen == 0u) gen = 1u;
            g_contexts[i].generation = gen;
            g_contexts[i].encoder = enc;
            g_contexts[i].decoder = dec;
            g_contexts[i].in_use = 1;
            *out_token = (((uint64_t)gen) << 32) | (uint64_t)(i + 1u);
            return 0;
        }
    }
    return -6;
}

static int bopus_context_close_locked(uint64_t token) {
    bopus_context* ctx = bopus_resolve(token);
    if (!ctx) return -1;
    bopus_destroy_context(ctx);
    return 0;
}

static int bopus_context_reset_locked(uint64_t token) {
    bopus_context* ctx = bopus_resolve(token);
    if (!ctx || !ctx->encoder || !ctx->decoder) return -1;
    if (p_encoder_ctl(ctx->encoder, BOPUS_RESET_STATE) != 0) return -3;
    if (p_decoder_ctl(ctx->decoder, BOPUS_RESET_STATE) != 0) return -3;
    return 0;
}

static int bopus_version_locked(char* out, size_t out_size) {
    if (!out || out_size == 0) {
        return -2;
    }
    out[0] = '\0';
    if (!p_get_version_string || !g_lib) {
        return -1;
    }
    const char* v = p_get_version_string();
    if (!v) {
        return -1;
    }
    size_t n = strlen(v);
    if (n >= out_size) {
        n = out_size - 1;
    }
    memcpy(out, v, n);
    out[n] = '\0';
    return (int)n;
}

static int bopus_encode_locked(uint64_t token, const int16_t* pcm, size_t pcm_len, int frame_samples, uint8_t* out, size_t max_out, size_t* out_len) {
    (void)pcm_len;
    if (!out_len) return -2;
    *out_len = 0;
    bopus_context* ctx = bopus_resolve(token);
    if (g_refs <= 0 || !ctx || !ctx->encoder || !pcm || !out) return -1;
    if (frame_samples <= 0 || max_out == 0 || max_out > 65536) return -2;
    int n = p_encode(ctx->encoder, pcm, frame_samples, out, (int)max_out);
    if (n <= 0) return -3;
    *out_len = (size_t)n;
    return 0;
}

static int bopus_decode_locked(uint64_t token, const uint8_t* data, size_t len, int frame_samples, int16_t* out, size_t max_samples_per_channel, size_t* out_samples) {
    if (!out_samples) return -2;
    *out_samples = 0;
    bopus_context* ctx = bopus_resolve(token);
    if (g_refs <= 0 || !ctx || !ctx->decoder || !data || !out) return -1;
    if (len == 0 || len > 4096 || frame_samples <= 0 || max_samples_per_channel < (size_t)frame_samples) return -2;
    int n = p_decode(ctx->decoder, data, (int)len, out, frame_samples, 0);
    if (n <= 0) return -3;
    if ((size_t)n > max_samples_per_channel) return -3;
    *out_samples = (size_t)n;
    return 0;
}

/* Exported locked entry points. */
int bopus_acquire(const uint8_t* path, size_t len) {
    bopus_lock_acquire();
    int result = bopus_acquire_locked(path, len);
    bopus_lock_release();
    return result;
}

int bopus_release(void) {
    bopus_lock_acquire();
    int result = bopus_release_locked();
    bopus_lock_release();
    return result;
}

int bopus_is_loaded(void) {
    bopus_lock_acquire();
    int result = bopus_is_loaded_locked();
    bopus_lock_release();
    return result;
}

int bopus_context_open(uint64_t* out_token) {
    bopus_lock_acquire();
    int result = bopus_context_open_locked(out_token);
    bopus_lock_release();
    return result;
}

int bopus_context_close(uint64_t token) {
    bopus_lock_acquire();
    int result = bopus_context_close_locked(token);
    bopus_lock_release();
    return result;
}

int bopus_context_reset(uint64_t token) {
    bopus_lock_acquire();
    int result = bopus_context_reset_locked(token);
    bopus_lock_release();
    return result;
}

int bopus_version(char* out, size_t out_size) {
    bopus_lock_acquire();
    int result = bopus_version_locked(out, out_size);
    bopus_lock_release();
    return result;
}

int bopus_encode(uint64_t token, const int16_t* pcm, size_t pcm_len, int frame_samples, uint8_t* out, size_t max_out, size_t* out_len) {
    bopus_lock_acquire();
    int result = bopus_encode_locked(token, pcm, pcm_len, frame_samples, out, max_out, out_len);
    bopus_lock_release();
    return result;
}

int bopus_decode(uint64_t token, const uint8_t* data, size_t len, int frame_samples, int16_t* out, size_t max_samples_per_channel, size_t* out_samples) {
    bopus_lock_acquire();
    int result = bopus_decode_locked(token, data, len, frame_samples, out, max_samples_per_channel, out_samples);
    bopus_lock_release();
    return result;
}
