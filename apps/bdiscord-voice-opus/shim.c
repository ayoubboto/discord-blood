/*
 * Minimal C ABI shim for the official Xiph.Org libopus shared library.
 *
 * No codec or cryptography is implemented here. The shim dynamically loads the installed
 * official libopus shared library, validates its exported symbols, owns one 48 kHz stereo
 * encoder and decoder, and marshals PCM/Opus buffers into caller-provided Blood slices.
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

typedef struct OpusEncoder OpusEncoder;
typedef struct OpusDecoder OpusDecoder;

typedef OpusEncoder* (*fn_encoder_create)(int, int, int, int*);
typedef void (*fn_encoder_destroy)(OpusEncoder*);
typedef int (*fn_encoder_ctl)(OpusEncoder*, int, ...);
typedef int (*fn_encode)(OpusEncoder*, const int16_t*, int, uint8_t*, int);
typedef OpusDecoder* (*fn_decoder_create)(int, int, int*);
typedef void (*fn_decoder_destroy)(OpusDecoder*);
typedef int (*fn_decode)(OpusDecoder*, const uint8_t*, int, int16_t*, int, int);
typedef const char* (*fn_get_version_string)(void);

static fn_encoder_create p_encoder_create;
static fn_encoder_destroy p_encoder_destroy;
static fn_encoder_ctl p_encoder_ctl;
static fn_encode p_encode;
static fn_decoder_create p_decoder_create;
static fn_decoder_destroy p_decoder_destroy;
static fn_decode p_decode;
static fn_get_version_string p_get_version_string;

static OpusEncoder* g_encoder = NULL;
static OpusDecoder* g_decoder = NULL;
static int g_refs = 0;
static char g_loaded_path[1024];

#define BOPUS_MAX_PATH_BYTES 1023
#define BOPUS_APPLICATION_AUDIO 2049
#define BOPUS_SET_BITRATE_REQUEST 4002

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

int bopus_acquire(const uint8_t* path, size_t len) {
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
    BOPUS_LOAD(p_decode, "opus_decode");
    BOPUS_LOAD(p_get_version_string, "opus_get_version_string");
    int err = 0;
    g_encoder = p_encoder_create(48000, 2, BOPUS_APPLICATION_AUDIO, &err);
    if (!g_encoder || err != 0) {
        if (g_encoder) p_encoder_destroy(g_encoder);
        g_encoder = NULL;
        bopus_unload_library();
        g_loaded_path[0] = '\0';
        return -5;
    }
    err = 0;
    g_decoder = p_decoder_create(48000, 2, &err);
    if (!g_decoder || err != 0) {
        if (g_decoder) p_decoder_destroy(g_decoder);
        g_decoder = NULL;
        p_encoder_destroy(g_encoder);
        g_encoder = NULL;
        bopus_unload_library();
        g_loaded_path[0] = '\0';
        return -5;
    }
    (void)p_encoder_ctl(g_encoder, BOPUS_SET_BITRATE_REQUEST, 96000);
    memcpy(g_loaded_path, path_buf, len + 1);
    g_refs = 1;
    return 0;
}

int bopus_release(void) {
    if (g_refs <= 0) {
        return -1;
    }
    g_refs -= 1;
    if (g_refs == 0) {
        if (g_decoder) { p_decoder_destroy(g_decoder); g_decoder = NULL; }
        if (g_encoder) { p_encoder_destroy(g_encoder); g_encoder = NULL; }
        bopus_unload_library();
        g_loaded_path[0] = '\0';
    }
    return 0;
}

int bopus_is_loaded(void) {
    return g_refs > 0 && g_lib != NULL && g_encoder != NULL && g_decoder != NULL ? 1 : 0;
}

int bopus_version(char* out, size_t out_size) {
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

int bopus_encode(const int16_t* pcm, size_t pcm_len, int frame_samples, uint8_t* out, size_t max_out, size_t* out_len) {
    (void)pcm_len;
    if (!out_len) return -2;
    *out_len = 0;
    if (g_refs <= 0 || !g_encoder || !pcm || !out) return -1;
    if (frame_samples <= 0 || max_out == 0 || max_out > 65536) return -2;
    int n = p_encode(g_encoder, pcm, frame_samples, out, (int)max_out);
    if (n <= 0) return -3;
    *out_len = (size_t)n;
    return 0;
}

int bopus_decode(const uint8_t* data, size_t len, int frame_samples, int16_t* out, size_t max_samples_per_channel, size_t* out_samples) {
    if (!out_samples) return -2;
    *out_samples = 0;
    if (g_refs <= 0 || !g_decoder || !data || !out) return -1;
    if (len == 0 || len > 4096 || frame_samples <= 0 || max_samples_per_channel < (size_t)frame_samples) return -2;
    int n = p_decode(g_decoder, data, (int)len, out, frame_samples, 0);
    if (n <= 0) return -3;
    if ((size_t)n > max_samples_per_channel) return -3;
    *out_samples = (size_t)n;
    return 0;
}
