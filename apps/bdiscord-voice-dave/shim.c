/*
 * Thin C ABI shim for the official discord/libdave v1.3.0 shared library.
 *
 * This file contains NO cryptography and no protocol implementation. It dynamically loads
 * the official library, installs a discard-only native log sink before any session exists,
 * validates exported symbols, owns the native session table, and marshals output buffers into
 * caller-provided Blood slices. All protected operations are performed by libdave.
 *
 * The declarations below match the public C API in libdave's include/dave/dave.h (MIT).
 * libdave v1.3.0 ownership rules: daveEncryptorSetKeyRatchet and
 * daveDecryptorTransitionToKeyRatchet do not take ownership of the supplied key ratchet.
 * This shim therefore keeps the encryptor's ratchet alive until daveEncryptorDestroy and keeps
 * the decryptor's ratchet alive through decrypt and daveDecryptorDestroy.
 */
#include <stdint.h>
#include <stddef.h>
#include <stdbool.h>
#include <string.h>

#ifdef _WIN32
#define WIN32_LEAN_AND_MEAN
#include <windows.h>
typedef HMODULE bdave_lib_handle;
static bdave_lib_handle g_lib = NULL;
static int bdave_load_library(const char* path) {
    g_lib = LoadLibraryA(path);
    return g_lib ? 0 : -1;
}
static void* bdave_get_symbol(const char* name) {
    return g_lib ? (void*)GetProcAddress(g_lib, name) : NULL;
}
static void bdave_unload_library(void) {
    if (g_lib) {
        FreeLibrary(g_lib);
        g_lib = NULL;
    }
}
#else
#include <dlfcn.h>
typedef void* bdave_lib_handle;
static bdave_lib_handle g_lib = NULL;
static int bdave_load_library(const char* path) {
    g_lib = dlopen(path, RTLD_NOW | RTLD_LOCAL);
    return g_lib ? 0 : -1;
}
static void* bdave_get_symbol(const char* name) {
    return g_lib ? dlsym(g_lib, name) : NULL;
}
static void bdave_unload_library(void) {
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
static SRWLOCK g_bdave_lock = SRWLOCK_INIT;
static void bdave_lock_acquire(void) {
    AcquireSRWLockExclusive(&g_bdave_lock);
}
static void bdave_lock_release(void) {
    ReleaseSRWLockExclusive(&g_bdave_lock);
}
#else
#include <pthread.h>
static pthread_mutex_t g_bdave_lock = PTHREAD_MUTEX_INITIALIZER;
static void bdave_lock_acquire(void) {
    pthread_mutex_lock(&g_bdave_lock);
}
static void bdave_lock_release(void) {
    pthread_mutex_unlock(&g_bdave_lock);
}
#endif

typedef struct DAVESession_s* DAVESessionHandle;
typedef struct DAVECommitResult_s* DAVECommitResultHandle;
typedef struct DAVEWelcomeResult_s* DAVEWelcomeResultHandle;
typedef struct DAVEKeyRatchet_s* DAVEKeyRatchetHandle;
typedef struct DAVEEncryptor_s* DAVEEncryptorHandle;
typedef struct DAVEDecryptor_s* DAVEDecryptorHandle;

typedef void (*DAVELogSinkCallback)(int severity, const char* file, int line, const char* message);
typedef void (*DAVEMLSFailureCallback)(const char* source, const char* reason, void* userData);

typedef uint16_t (*fn_max_protocol_version)(void);
typedef void (*fn_set_log_sink)(DAVELogSinkCallback);
typedef void (*fn_free)(void*);
typedef DAVESessionHandle (*fn_session_create)(void*, const char*, DAVEMLSFailureCallback, void*);
typedef void (*fn_session_destroy)(DAVESessionHandle);
typedef void (*fn_session_init)(DAVESessionHandle, uint16_t, uint64_t, const char*);
typedef void (*fn_session_reset)(DAVESessionHandle);
typedef void (*fn_session_set_protocol_version)(DAVESessionHandle, uint16_t);
typedef uint16_t (*fn_session_get_protocol_version)(DAVESessionHandle);
typedef void (*fn_session_set_external_sender)(DAVESessionHandle, const uint8_t*, size_t);
typedef void (*fn_session_add_recognized_user)(DAVESessionHandle, const char*);
typedef void (*fn_session_remove_recognized_user)(DAVESessionHandle, const char*);
typedef void (*fn_session_process_proposals)(DAVESessionHandle, const uint8_t*, size_t, uint8_t**, size_t*);
typedef DAVECommitResultHandle (*fn_session_process_commit)(DAVESessionHandle, const uint8_t*, size_t);
typedef DAVEWelcomeResultHandle (*fn_session_process_welcome)(DAVESessionHandle, const uint8_t*, size_t);
typedef void (*fn_session_get_key_package)(DAVESessionHandle, uint8_t**, size_t*);
typedef DAVEKeyRatchetHandle (*fn_session_get_key_ratchet)(DAVESessionHandle, const char*);
typedef void (*fn_session_get_last_epoch_authenticator)(DAVESessionHandle, uint8_t**, size_t*);
typedef void (*fn_key_ratchet_destroy)(DAVEKeyRatchetHandle);
typedef bool (*fn_commit_result_is_failed)(DAVECommitResultHandle);
typedef bool (*fn_commit_result_is_ignored)(DAVECommitResultHandle);
typedef void (*fn_commit_result_destroy)(DAVECommitResultHandle);
typedef void (*fn_welcome_result_destroy)(DAVEWelcomeResultHandle);
typedef DAVEEncryptorHandle (*fn_encryptor_create)(void);
typedef void (*fn_encryptor_destroy)(DAVEEncryptorHandle);
typedef void (*fn_encryptor_set_key_ratchet)(DAVEEncryptorHandle, DAVEKeyRatchetHandle);
typedef void (*fn_encryptor_assign_ssrc_to_codec)(DAVEEncryptorHandle, uint32_t, int);
typedef void (*fn_encryptor_set_passthrough_mode)(DAVEEncryptorHandle, bool);
typedef bool (*fn_encryptor_has_key_ratchet)(DAVEEncryptorHandle);
typedef bool (*fn_encryptor_is_passthrough_mode)(DAVEEncryptorHandle);
typedef size_t (*fn_encryptor_get_max_ciphertext_byte_size)(DAVEEncryptorHandle, int, size_t);
typedef int (*fn_encryptor_encrypt)(DAVEEncryptorHandle, int, uint32_t, const uint8_t*, size_t, uint8_t*, size_t, size_t*);
typedef DAVEDecryptorHandle (*fn_decryptor_create)(void);
typedef void (*fn_decryptor_destroy)(DAVEDecryptorHandle);
typedef void (*fn_decryptor_transition_to_key_ratchet)(DAVEDecryptorHandle, DAVEKeyRatchetHandle);
typedef void (*fn_decryptor_transition_to_passthrough_mode)(DAVEDecryptorHandle, bool);
typedef size_t (*fn_decryptor_get_max_plaintext_byte_size)(DAVEDecryptorHandle, int, size_t);
typedef int (*fn_decryptor_decrypt)(DAVEDecryptorHandle, int, const uint8_t*, size_t, uint8_t*, size_t, size_t*);

static fn_max_protocol_version p_max_protocol_version;
static fn_set_log_sink p_set_log_sink;
static fn_free p_free;
static fn_session_create p_session_create;
static fn_session_destroy p_session_destroy;
static fn_session_init p_session_init;
static fn_session_reset p_session_reset;
static fn_session_set_protocol_version p_session_set_protocol_version;
static fn_session_get_protocol_version p_session_get_protocol_version;
static fn_session_set_external_sender p_session_set_external_sender;
static fn_session_add_recognized_user p_session_add_recognized_user;
static fn_session_remove_recognized_user p_session_remove_recognized_user;
static fn_session_process_proposals p_session_process_proposals;
static fn_session_process_commit p_session_process_commit;
static fn_session_process_welcome p_session_process_welcome;
static fn_session_get_key_package p_session_get_key_package;
static fn_session_get_key_ratchet p_session_get_key_ratchet;
static fn_session_get_last_epoch_authenticator p_session_get_last_epoch_authenticator;
static fn_key_ratchet_destroy p_key_ratchet_destroy;
static fn_commit_result_is_failed p_commit_result_is_failed;
static fn_commit_result_is_ignored p_commit_result_is_ignored;
static fn_commit_result_destroy p_commit_result_destroy;
static fn_welcome_result_destroy p_welcome_result_destroy;
static fn_encryptor_create p_encryptor_create;
static fn_encryptor_destroy p_encryptor_destroy;
static fn_encryptor_set_key_ratchet p_encryptor_set_key_ratchet;
static fn_encryptor_assign_ssrc_to_codec p_encryptor_assign_ssrc_to_codec;
static fn_encryptor_set_passthrough_mode p_encryptor_set_passthrough_mode;
static fn_encryptor_has_key_ratchet p_encryptor_has_key_ratchet;
static fn_encryptor_is_passthrough_mode p_encryptor_is_passthrough_mode;
static fn_encryptor_get_max_ciphertext_byte_size p_encryptor_get_max_ciphertext_byte_size;
static fn_encryptor_encrypt p_encryptor_encrypt;
static fn_decryptor_create p_decryptor_create;
static fn_decryptor_destroy p_decryptor_destroy;
static fn_decryptor_transition_to_key_ratchet p_decryptor_transition_to_key_ratchet;
static fn_decryptor_transition_to_passthrough_mode p_decryptor_transition_to_passthrough_mode;
static fn_decryptor_get_max_plaintext_byte_size p_decryptor_get_max_plaintext_byte_size;
static fn_decryptor_decrypt p_decryptor_decrypt;

#define BDAVE_MAX_SESSIONS 256
#define BDAVE_MAX_ID_BYTES 63
#define BDAVE_MAX_PATH_BYTES 1023

typedef struct {
    int in_use;
    uint32_t generation;
    DAVESessionHandle handle;
    DAVEEncryptorHandle encryptor;
    /* daveEncryptorSetKeyRatchet does not take ownership; keep the ratchet alive until the
     * encryptor is destroyed. */
    DAVEKeyRatchetHandle encryptor_ratchet;
    int failure_count;
} bdave_slot;

static bdave_slot g_slots[BDAVE_MAX_SESSIONS];
static int g_refs = 0;
static int g_active_sessions = 0;
static char g_loaded_path[BDAVE_MAX_PATH_BYTES + 1];
static int g_log_counts[5];

/* Native logs are always discarded before session creation. Only fixed severity counters are
 * retained; message text, file paths and raw protocol/key material are never copied or logged.
 * Counters use atomic increments so a native callback cannot race a diagnostics read. */
static void bdave_log_count_inc(int idx) {
#ifdef _WIN32
    InterlockedIncrement((volatile LONG*)&g_log_counts[idx]);
#else
    __sync_fetch_and_add(&g_log_counts[idx], 1);
#endif
}

static int bdave_log_count_get(int idx) {
#ifdef _WIN32
    return (int)InterlockedCompareExchange((volatile LONG*)&g_log_counts[idx], 0, 0);
#else
    return __sync_fetch_and_add(&g_log_counts[idx], 0);
#endif
}

static void bdave_log_counts_clear(void) {
    for (int i = 0; i < 5; ++i) {
#ifdef _WIN32
        InterlockedExchange((volatile LONG*)&g_log_counts[i], 0);
#else
        __sync_lock_test_and_set(&g_log_counts[i], 0);
#endif
    }
}

static void bdave_log_sink(int severity, const char* file, int line, const char* message) {
    (void)file;
    (void)line;
    (void)message;
    if (severity < 0 || severity > 4) {
        bdave_log_count_inc(4);
    } else {
        bdave_log_count_inc(severity);
    }
}

static void bdave_mls_failure(const char* source, const char* reason, void* user_data) {
    (void)source;
    (void)reason;
    if (user_data) {
        bdave_slot* slot = (bdave_slot*)user_data;
        slot->failure_count += 1;
    }
}

static int bdave_load_symbol(void* target, size_t target_size, const char* name) {
    void* sym = bdave_get_symbol(name);
    if (!sym) {
        return 0;
    }
    if (target_size != sizeof(void*)) {
        return 0;
    }
    memcpy(target, &sym, sizeof(void*));
    return 1;
}

#define BDAVE_LOAD(field, name) \
    do { \
        if (!bdave_load_symbol(&(field), sizeof(field), name)) { \
            bdave_unload_library(); \
            g_loaded_path[0] = '\0'; \
            return -2; \
        } \
    } while (0)

static bdave_slot* bdave_resolve(uint64_t token) {
    if (token == 0ULL) {
        return NULL;
    }
    uint32_t idx = (uint32_t)((token & 0xffffffffu) - 1u);
    uint32_t gen = (uint32_t)(token >> 32);
    if (idx >= BDAVE_MAX_SESSIONS) {
        return NULL;
    }
    bdave_slot* slot = &g_slots[idx];
    if (!slot->in_use || slot->generation != gen) {
        return NULL;
    }
    return slot;
}

static int bdave_copy_id(const uint8_t* src, size_t len, char* out, size_t out_size) {
    if (!src || !out || len == 0 || len >= out_size) {
        return -1;
    }
    memcpy(out, src, len);
    out[len] = '\0';
    return 0;
}

static int bdave_acquire_locked(const uint8_t* path, size_t len) {
    if (g_refs > 0) {
        if (!path || len == 0 || len > BDAVE_MAX_PATH_BYTES) {
            return -3;
        }
        if (strlen(g_loaded_path) != len || memcmp(g_loaded_path, path, len) != 0) {
            return -4;
        }
        g_refs += 1;
        return 0;
    }
    if (!path || len == 0 || len > BDAVE_MAX_PATH_BYTES) {
        return -3;
    }
    char path_buf[BDAVE_MAX_PATH_BYTES + 1];
    memcpy(path_buf, path, len);
    path_buf[len] = '\0';
    if (bdave_load_library(path_buf) != 0) {
        return -1;
    }
    BDAVE_LOAD(p_max_protocol_version, "daveMaxSupportedProtocolVersion");
    BDAVE_LOAD(p_set_log_sink, "daveSetLogSinkCallback");
    BDAVE_LOAD(p_free, "daveFree");
    BDAVE_LOAD(p_session_create, "daveSessionCreate");
    BDAVE_LOAD(p_session_destroy, "daveSessionDestroy");
    BDAVE_LOAD(p_session_init, "daveSessionInit");
    BDAVE_LOAD(p_session_reset, "daveSessionReset");
    BDAVE_LOAD(p_session_set_protocol_version, "daveSessionSetProtocolVersion");
    BDAVE_LOAD(p_session_get_protocol_version, "daveSessionGetProtocolVersion");
    BDAVE_LOAD(p_session_set_external_sender, "daveSessionSetExternalSender");
    BDAVE_LOAD(p_session_add_recognized_user, "daveSessionAddRecognizedUser");
    BDAVE_LOAD(p_session_remove_recognized_user, "daveSessionRemoveRecognizedUser");
    BDAVE_LOAD(p_session_process_proposals, "daveSessionProcessProposals");
    BDAVE_LOAD(p_session_process_commit, "daveSessionProcessCommit");
    BDAVE_LOAD(p_session_process_welcome, "daveSessionProcessWelcome");
    BDAVE_LOAD(p_session_get_key_package, "daveSessionGetMarshalledKeyPackage");
    BDAVE_LOAD(p_session_get_key_ratchet, "daveSessionGetKeyRatchet");
    BDAVE_LOAD(p_session_get_last_epoch_authenticator, "daveSessionGetLastEpochAuthenticator");
    BDAVE_LOAD(p_key_ratchet_destroy, "daveKeyRatchetDestroy");
    BDAVE_LOAD(p_commit_result_is_failed, "daveCommitResultIsFailed");
    BDAVE_LOAD(p_commit_result_is_ignored, "daveCommitResultIsIgnored");
    BDAVE_LOAD(p_commit_result_destroy, "daveCommitResultDestroy");
    BDAVE_LOAD(p_welcome_result_destroy, "daveWelcomeResultDestroy");
    BDAVE_LOAD(p_encryptor_create, "daveEncryptorCreate");
    BDAVE_LOAD(p_encryptor_destroy, "daveEncryptorDestroy");
    BDAVE_LOAD(p_encryptor_set_key_ratchet, "daveEncryptorSetKeyRatchet");
    BDAVE_LOAD(p_encryptor_assign_ssrc_to_codec, "daveEncryptorAssignSsrcToCodec");
    BDAVE_LOAD(p_encryptor_set_passthrough_mode, "daveEncryptorSetPassthroughMode");
    BDAVE_LOAD(p_encryptor_has_key_ratchet, "daveEncryptorHasKeyRatchet");
    BDAVE_LOAD(p_encryptor_is_passthrough_mode, "daveEncryptorIsPassthroughMode");
    BDAVE_LOAD(p_encryptor_get_max_ciphertext_byte_size, "daveEncryptorGetMaxCiphertextByteSize");
    BDAVE_LOAD(p_encryptor_encrypt, "daveEncryptorEncrypt");
    BDAVE_LOAD(p_decryptor_create, "daveDecryptorCreate");
    BDAVE_LOAD(p_decryptor_destroy, "daveDecryptorDestroy");
    BDAVE_LOAD(p_decryptor_transition_to_key_ratchet, "daveDecryptorTransitionToKeyRatchet");
    BDAVE_LOAD(p_decryptor_transition_to_passthrough_mode, "daveDecryptorTransitionToPassthroughMode");
    BDAVE_LOAD(p_decryptor_get_max_plaintext_byte_size, "daveDecryptorGetMaxPlaintextByteSize");
    BDAVE_LOAD(p_decryptor_decrypt, "daveDecryptorDecrypt");

    memset(g_slots, 0, sizeof(g_slots));
    bdave_log_counts_clear();
    g_active_sessions = 0;
    memcpy(g_loaded_path, path_buf, len + 1);
    g_refs = 1;
    p_set_log_sink(bdave_log_sink);
    return 0;
}

static int bdave_release_locked(void) {
    if (g_refs <= 0) {
        return -1;
    }
    if (g_refs == 1 && g_active_sessions > 0) {
        return 1;
    }
    g_refs -= 1;
    if (g_refs == 0) {
        p_set_log_sink(NULL);
        bdave_unload_library();
        memset(g_slots, 0, sizeof(g_slots));
        g_loaded_path[0] = '\0';
    }
    return 0;
}

static int bdave_is_loaded_locked(void) {
    return g_refs > 0 && g_lib != NULL ? 1 : 0;
}

static int bdave_active_sessions_locked(void) {
    return g_active_sessions;
}

static int bdave_max_protocol_version_locked(void) {
    if (!p_max_protocol_version) {
        return 0;
    }
    return (int)p_max_protocol_version();
}

static int bdave_log_count_locked(int severity) {
    if (severity < 0 || severity > 4) {
        return 0;
    }
    return bdave_log_count_get(severity);
}

static void bdave_reset_log_counts_locked(void) {
    bdave_log_counts_clear();
}

static int bdave_session_create_locked(uint64_t* out_token) {
    if (!out_token || g_refs <= 0) {
        return -1;
    }
    *out_token = 0ULL;
    for (uint32_t i = 0; i < BDAVE_MAX_SESSIONS; ++i) {
        if (!g_slots[i].in_use) {
            uint32_t gen = g_slots[i].generation + 1u;
            if (gen == 0u) {
                gen = 1u;
            }
            g_slots[i].generation = gen;
            g_slots[i].in_use = 1;
            g_slots[i].failure_count = 0;
            g_slots[i].encryptor = NULL;
            g_slots[i].encryptor_ratchet = NULL;
            g_slots[i].handle = p_session_create(NULL, NULL, bdave_mls_failure, &g_slots[i]);
            if (!g_slots[i].handle) {
                g_slots[i].in_use = 0;
                return -2;
            }
            g_active_sessions += 1;
            *out_token = (((uint64_t)gen) << 32) | (uint64_t)(i + 1u);
            return 0;
        }
    }
    return -3;
}

static int bdave_session_destroy_locked(uint64_t token) {
    bdave_slot* slot = bdave_resolve(token);
    if (!slot) {
        return -1;
    }
    DAVESessionHandle handle = slot->handle;
    if (slot->encryptor) {
        p_encryptor_destroy(slot->encryptor);
        slot->encryptor = NULL;
    }
    if (slot->encryptor_ratchet) {
        p_key_ratchet_destroy(slot->encryptor_ratchet);
        slot->encryptor_ratchet = NULL;
    }
    p_session_destroy(handle);
    slot->handle = NULL;
    slot->in_use = 0;
    if (g_active_sessions > 0) {
        g_active_sessions -= 1;
    }
    return 0;
}

static int bdave_session_failure_count_locked(uint64_t token) {
    bdave_slot* slot = bdave_resolve(token);
    if (!slot) {
        return -1;
    }
    return slot->failure_count;
}

static int bdave_session_init_locked(uint64_t token, uint16_t version, uint64_t group_id, const uint8_t* self_user_id, size_t len) {
    bdave_slot* slot = bdave_resolve(token);
    if (!slot) {
        return -1;
    }
    char uid[BDAVE_MAX_ID_BYTES + 1];
    if (bdave_copy_id(self_user_id, len, uid, sizeof(uid)) != 0) {
        return -2;
    }
    p_session_init(slot->handle, version, group_id, uid);
    return 0;
}

static int bdave_session_reset_locked(uint64_t token) {
    bdave_slot* slot = bdave_resolve(token);
    if (!slot) {
        return -1;
    }
    if (slot->encryptor) {
        p_encryptor_destroy(slot->encryptor);
        slot->encryptor = NULL;
    }
    if (slot->encryptor_ratchet) {
        p_key_ratchet_destroy(slot->encryptor_ratchet);
        slot->encryptor_ratchet = NULL;
    }
    p_session_reset(slot->handle);
    return 0;
}

static int bdave_session_set_protocol_version_locked(uint64_t token, uint16_t version) {
    bdave_slot* slot = bdave_resolve(token);
    if (!slot) {
        return -1;
    }
    p_session_set_protocol_version(slot->handle, version);
    return 0;
}

static int bdave_session_get_protocol_version_locked(uint64_t token) {
    bdave_slot* slot = bdave_resolve(token);
    if (!slot) {
        return -1;
    }
    return (int)p_session_get_protocol_version(slot->handle);
}

static int bdave_session_set_external_sender_locked(uint64_t token, const uint8_t* bytes, size_t len) {
    bdave_slot* slot = bdave_resolve(token);
    if (!slot || (!bytes && len > 0)) {
        return -1;
    }
    int before = slot->failure_count;
    p_session_set_external_sender(slot->handle, bytes, len);
    return slot->failure_count > before ? 2 : 0;
}

static int bdave_session_add_recognized_user_locked(uint64_t token, const uint8_t* user_id, size_t len) {
    bdave_slot* slot = bdave_resolve(token);
    if (!slot) {
        return -1;
    }
    char uid[BDAVE_MAX_ID_BYTES + 1];
    if (bdave_copy_id(user_id, len, uid, sizeof(uid)) != 0) {
        return -2;
    }
    p_session_add_recognized_user(slot->handle, uid);
    return 0;
}

static int bdave_session_remove_recognized_user_locked(uint64_t token, const uint8_t* user_id, size_t len) {
    bdave_slot* slot = bdave_resolve(token);
    if (!slot) {
        return -1;
    }
    char uid[BDAVE_MAX_ID_BYTES + 1];
    if (bdave_copy_id(user_id, len, uid, sizeof(uid)) != 0) {
        return -2;
    }
    p_session_remove_recognized_user(slot->handle, uid);
    return 0;
}

static int bdave_session_get_key_package_locked(uint64_t token, uint8_t* out, size_t cap, size_t* written) {
    if (written) {
        *written = 0;
    }
    bdave_slot* slot = bdave_resolve(token);
    if (!slot || !written) {
        return -1;
    }
    uint8_t* data = NULL;
    size_t len = 0;
    p_session_get_key_package(slot->handle, &data, &len);
    if (!data || len == 0) {
        if (data) {
            p_free(data);
        }
        return -1;
    }
    if (!out || cap < len) {
        *written = len;
        p_free(data);
        return -2;
    }
    memcpy(out, data, len);
    *written = len;
    p_free(data);
    return 0;
}

static int bdave_session_process_proposals_locked(uint64_t token, const uint8_t* proposals, size_t len, uint8_t* out, size_t cap, size_t* written) {
    if (written) {
        *written = 0;
    }
    bdave_slot* slot = bdave_resolve(token);
    if (!slot || !written || (!proposals && len > 0)) {
        return -1;
    }
    uint8_t* data = NULL;
    size_t out_len = 0;
    int before = slot->failure_count;
    p_session_process_proposals(slot->handle, proposals, len, &data, &out_len);
    if (!data || out_len == 0) {
        if (data) {
            p_free(data);
        }
        return slot->failure_count > before ? 2 : 0;
    }
    if (!out || cap < out_len) {
        *written = out_len;
        p_free(data);
        return -2;
    }
    memcpy(out, data, out_len);
    *written = out_len;
    p_free(data);
    return 1;
}

static int bdave_session_process_commit_locked(uint64_t token, const uint8_t* commit, size_t len) {
    bdave_slot* slot = bdave_resolve(token);
    if (!slot || (!commit && len > 0)) {
        return -1;
    }
    DAVECommitResultHandle result = p_session_process_commit(slot->handle, commit, len);
    if (!result) {
        return -1;
    }
    bool failed = p_commit_result_is_failed(result);
    bool ignored = p_commit_result_is_ignored(result);
    p_commit_result_destroy(result);
    if (failed) {
        return 2;
    }
    if (ignored) {
        return 1;
    }
    return 0;
}

static int bdave_session_process_welcome_locked(uint64_t token, const uint8_t* welcome, size_t len) {
    bdave_slot* slot = bdave_resolve(token);
    if (!slot || (!welcome && len > 0)) {
        return -1;
    }
    DAVEWelcomeResultHandle result = p_session_process_welcome(slot->handle, welcome, len);
    if (!result) {
        return 1;
    }
    p_welcome_result_destroy(result);
    return 0;
}

static int bdave_session_has_key_ratchet_locked(uint64_t token, const uint8_t* user_id, size_t len) {
    bdave_slot* slot = bdave_resolve(token);
    if (!slot) {
        return -1;
    }
    char uid[BDAVE_MAX_ID_BYTES + 1];
    if (bdave_copy_id(user_id, len, uid, sizeof(uid)) != 0) {
        return -2;
    }
    DAVEKeyRatchetHandle ratchet = p_session_get_key_ratchet(slot->handle, uid);
    if (!ratchet) {
        return 0;
    }
    p_key_ratchet_destroy(ratchet);
    return 1;
}

static int bdave_session_is_established_locked(uint64_t token) {
    bdave_slot* slot = bdave_resolve(token);
    if (!slot) {
        return -1;
    }
    uint8_t* data = NULL;
    size_t len = 0;
    p_session_get_last_epoch_authenticator(slot->handle, &data, &len);
    int established = (data != NULL && len > 0) ? 1 : 0;
    if (data) {
        p_free(data);
    }
    return established;
}

static int bdave_session_prepare_media_locked(uint64_t token, const uint8_t* self_user_id, size_t len) {
    bdave_slot* slot = bdave_resolve(token);
    if (!slot) {
        return -1;
    }
    char uid[BDAVE_MAX_ID_BYTES + 1];
    if (bdave_copy_id(self_user_id, len, uid, sizeof(uid)) != 0) {
        return -2;
    }
    if (slot->encryptor) {
        p_encryptor_destroy(slot->encryptor);
        slot->encryptor = NULL;
    }
    if (slot->encryptor_ratchet) {
        p_key_ratchet_destroy(slot->encryptor_ratchet);
        slot->encryptor_ratchet = NULL;
    }
    DAVEEncryptorHandle enc = p_encryptor_create();
    if (!enc) {
        return -3;
    }
    DAVEKeyRatchetHandle ratchet = p_session_get_key_ratchet(slot->handle, uid);
    if (!ratchet) {
        p_encryptor_destroy(enc);
        return -4;
    }
    p_encryptor_set_key_ratchet(enc, ratchet);
    p_encryptor_set_passthrough_mode(enc, false);
    slot->encryptor = enc;
    slot->encryptor_ratchet = ratchet;
    return 0;
}

static int bdave_session_encrypt_media_locked(uint64_t token, uint32_t ssrc, const uint8_t* frame, size_t len, uint8_t* out, size_t cap, size_t* written) {
    if (written) {
        *written = 0;
    }
    bdave_slot* slot = bdave_resolve(token);
    if (!slot || !slot->encryptor || !written || (!frame && len > 0) || !out) {
        return -1;
    }
    if (len == 0 || len > 4096 || cap == 0 || cap > 4096) {
        return -2;
    }
    p_encryptor_assign_ssrc_to_codec(slot->encryptor, ssrc, 1 /* DAVE_CODEC_OPUS */);
    size_t max_cipher = p_encryptor_get_max_ciphertext_byte_size(slot->encryptor, 0 /* audio */, len);
    if (max_cipher == 0 || max_cipher > cap) {
        return -2;
    }
    size_t out_len = 0;
    int result = p_encryptor_encrypt(slot->encryptor, 0, ssrc, frame, len, out, cap, &out_len);
    if (result == 0) {
        if (out_len == 0 || out_len > cap) {
            return -2;
        }
        *written = out_len;
    }
    return result;
}

static int bdave_session_decrypt_media_locked(uint64_t token, const uint8_t* user_id, size_t id_len, const uint8_t* frame, size_t len, uint8_t* out, size_t cap, size_t* written) {
    if (written) {
        *written = 0;
    }
    bdave_slot* slot = bdave_resolve(token);
    if (!slot || !written || (!user_id && id_len > 0) || (!frame && len > 0) || !out) {
        return -1;
    }
    char uid[BDAVE_MAX_ID_BYTES + 1];
    if (bdave_copy_id(user_id, id_len, uid, sizeof(uid)) != 0) {
        return -2;
    }
    if (len == 0 || len > 4096 || cap == 0 || cap > 4096) {
        return -2;
    }
    DAVEDecryptorHandle dec = p_decryptor_create();
    if (!dec) {
        return -3;
    }
    DAVEKeyRatchetHandle ratchet = p_session_get_key_ratchet(slot->handle, uid);
    if (!ratchet) {
        p_decryptor_destroy(dec);
        return -4;
    }
    p_decryptor_transition_to_key_ratchet(dec, ratchet);
    size_t max_plain = p_decryptor_get_max_plaintext_byte_size(dec, 0 /* audio */, len);
    if (max_plain == 0 || max_plain > cap) {
        p_decryptor_destroy(dec);
        p_key_ratchet_destroy(ratchet);
        return -2;
    }
    size_t out_len = 0;
    int result = p_decryptor_decrypt(dec, 0, frame, len, out, cap, &out_len);
    p_decryptor_destroy(dec);
    /* daveDecryptorTransitionToKeyRatchet does not take ownership; keep the ratchet alive until
     * the decryptor has been destroyed. */
    p_key_ratchet_destroy(ratchet);
    if (result == 0) {
        if (out_len == 0 || out_len > cap) {
            return -2;
        }
        *written = out_len;
    }
    return result;
}

static int bdave_media_fail_closed_probe_locked(void) {
    if (g_refs <= 0) {
        return -1;
    }
    DAVEEncryptorHandle enc = p_encryptor_create();
    if (!enc) {
        return -1;
    }
    p_encryptor_assign_ssrc_to_codec(enc, 0u, 1 /* DAVE_CODEC_OPUS */);
    p_encryptor_set_passthrough_mode(enc, false);
    if (p_encryptor_has_key_ratchet(enc) || p_encryptor_is_passthrough_mode(enc)) {
        p_encryptor_destroy(enc);
        return 0;
    }
    uint8_t frame[16] = {0x0d, 0xc5, 0xae, 0xdd, 0x5b, 0xdc, 0x3f, 0x20,
                         0xbe, 0x56, 0x97, 0xe5, 0x4d, 0xd1, 0xf4, 0x37};
    size_t cap = p_encryptor_get_max_ciphertext_byte_size(enc, 0 /* DAVE_MEDIA_TYPE_AUDIO */, sizeof(frame));
    if (cap == 0 || cap > 4096) {
        p_encryptor_destroy(enc);
        return 0;
    }
    uint8_t out[4096];
    size_t written = 0;
    int result = p_encryptor_encrypt(enc, 0, 0u, frame, sizeof(frame), out, cap, &written);
    p_encryptor_destroy(enc);
    /* 2 = DAVE_ENCRYPTOR_RESULT_CODE_MISSING_KEY_RATCHET: official library fail-closed path. */
    return result == 2 ? 1 : 0;
}

/* Exported locked entry points. */
int bdave_acquire(const uint8_t* path, size_t len) {
    bdave_lock_acquire();
    int result = bdave_acquire_locked(path, len);
    bdave_lock_release();
    return result;
}

int bdave_release(void) {
    bdave_lock_acquire();
    int result = bdave_release_locked();
    bdave_lock_release();
    return result;
}

int bdave_is_loaded(void) {
    bdave_lock_acquire();
    int result = bdave_is_loaded_locked();
    bdave_lock_release();
    return result;
}

int bdave_active_sessions(void) {
    bdave_lock_acquire();
    int result = bdave_active_sessions_locked();
    bdave_lock_release();
    return result;
}

int bdave_max_protocol_version(void) {
    bdave_lock_acquire();
    int result = bdave_max_protocol_version_locked();
    bdave_lock_release();
    return result;
}

int bdave_log_count(int severity) {
    bdave_lock_acquire();
    int result = bdave_log_count_locked(severity);
    bdave_lock_release();
    return result;
}

void bdave_reset_log_counts(void) {
    bdave_lock_acquire();
    bdave_reset_log_counts_locked();
    bdave_lock_release();
}

int bdave_session_create(uint64_t* out_token) {
    bdave_lock_acquire();
    int result = bdave_session_create_locked(out_token);
    bdave_lock_release();
    return result;
}

int bdave_session_destroy(uint64_t token) {
    bdave_lock_acquire();
    int result = bdave_session_destroy_locked(token);
    bdave_lock_release();
    return result;
}

int bdave_session_failure_count(uint64_t token) {
    bdave_lock_acquire();
    int result = bdave_session_failure_count_locked(token);
    bdave_lock_release();
    return result;
}

int bdave_session_init(uint64_t token, uint16_t version, uint64_t group_id, const uint8_t* self_user_id, size_t len) {
    bdave_lock_acquire();
    int result = bdave_session_init_locked(token, version, group_id, self_user_id, len);
    bdave_lock_release();
    return result;
}

int bdave_session_reset(uint64_t token) {
    bdave_lock_acquire();
    int result = bdave_session_reset_locked(token);
    bdave_lock_release();
    return result;
}

int bdave_session_set_protocol_version(uint64_t token, uint16_t version) {
    bdave_lock_acquire();
    int result = bdave_session_set_protocol_version_locked(token, version);
    bdave_lock_release();
    return result;
}

int bdave_session_get_protocol_version(uint64_t token) {
    bdave_lock_acquire();
    int result = bdave_session_get_protocol_version_locked(token);
    bdave_lock_release();
    return result;
}

int bdave_session_set_external_sender(uint64_t token, const uint8_t* bytes, size_t len) {
    bdave_lock_acquire();
    int result = bdave_session_set_external_sender_locked(token, bytes, len);
    bdave_lock_release();
    return result;
}

int bdave_session_add_recognized_user(uint64_t token, const uint8_t* user_id, size_t len) {
    bdave_lock_acquire();
    int result = bdave_session_add_recognized_user_locked(token, user_id, len);
    bdave_lock_release();
    return result;
}

int bdave_session_remove_recognized_user(uint64_t token, const uint8_t* user_id, size_t len) {
    bdave_lock_acquire();
    int result = bdave_session_remove_recognized_user_locked(token, user_id, len);
    bdave_lock_release();
    return result;
}

int bdave_session_get_key_package(uint64_t token, uint8_t* out, size_t cap, size_t* written) {
    bdave_lock_acquire();
    int result = bdave_session_get_key_package_locked(token, out, cap, written);
    bdave_lock_release();
    return result;
}

int bdave_session_process_proposals(uint64_t token, const uint8_t* proposals, size_t len, uint8_t* out, size_t cap, size_t* written) {
    bdave_lock_acquire();
    int result = bdave_session_process_proposals_locked(token, proposals, len, out, cap, written);
    bdave_lock_release();
    return result;
}

int bdave_session_process_commit(uint64_t token, const uint8_t* commit, size_t len) {
    bdave_lock_acquire();
    int result = bdave_session_process_commit_locked(token, commit, len);
    bdave_lock_release();
    return result;
}

int bdave_session_process_welcome(uint64_t token, const uint8_t* welcome, size_t len) {
    bdave_lock_acquire();
    int result = bdave_session_process_welcome_locked(token, welcome, len);
    bdave_lock_release();
    return result;
}

int bdave_session_has_key_ratchet(uint64_t token, const uint8_t* user_id, size_t len) {
    bdave_lock_acquire();
    int result = bdave_session_has_key_ratchet_locked(token, user_id, len);
    bdave_lock_release();
    return result;
}

int bdave_session_is_established(uint64_t token) {
    bdave_lock_acquire();
    int result = bdave_session_is_established_locked(token);
    bdave_lock_release();
    return result;
}

int bdave_session_prepare_media(uint64_t token, const uint8_t* self_user_id, size_t len) {
    bdave_lock_acquire();
    int result = bdave_session_prepare_media_locked(token, self_user_id, len);
    bdave_lock_release();
    return result;
}

int bdave_session_encrypt_media(uint64_t token, uint32_t ssrc, const uint8_t* frame, size_t len, uint8_t* out, size_t cap, size_t* written) {
    bdave_lock_acquire();
    int result = bdave_session_encrypt_media_locked(token, ssrc, frame, len, out, cap, written);
    bdave_lock_release();
    return result;
}

int bdave_session_decrypt_media(uint64_t token, const uint8_t* user_id, size_t id_len, const uint8_t* frame, size_t len, uint8_t* out, size_t cap, size_t* written) {
    bdave_lock_acquire();
    int result = bdave_session_decrypt_media_locked(token, user_id, id_len, frame, len, out, cap, written);
    bdave_lock_release();
    return result;
}

int bdave_media_fail_closed_probe(void) {
    bdave_lock_acquire();
    int result = bdave_media_fail_closed_probe_locked();
    bdave_lock_release();
    return result;
}
