package com.callqueue.app.domain.model

enum class CustomerStatus {
    PENDING,
    COMPLETED,
    BUSY,
    NO_ANSWER,
    CALLBACK,
    SKIPPED
}

enum class CallResult {
    CONNECTED,
    NO_ANSWER,
    BUSY,
    CALLBACK,
    SKIPPED,
    OTHER
}

enum class CallingMode {
    ASSISTED, // Opens dialer or shows confirmation
    DIRECT    // Places call directly using CALL_PHONE permission
}

enum class SimSlot(val slotIndex: Int, val displayName: String) {
    SIM_1(0, "SIM 1 (Company SIM)"),
    SIM_2(1, "SIM 2 (Personal SIM)"),
    DEFAULT(-1, "System Default SIM")
}

enum class CallState {
    IDLE,
    DIALING,
    ACTIVE,
    ENDED
}
