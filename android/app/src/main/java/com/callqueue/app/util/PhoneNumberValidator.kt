package com.callqueue.app.util

data class ValidatedNumber(
    val name: String,
    val rawPhone: String,
    val normalizedPhone: String,
    val isValid: Boolean,
    val rejectionReason: String? = null
)

data class ValidationReport(
    val totalRows: Int,
    val validNumbers: List<ValidatedNumber>,
    val duplicates: List<ValidatedNumber>,
    val invalidNumbers: List<ValidatedNumber>
)

object PhoneNumberValidator {

    /**
     * Normalizes phone number, prioritizing Indian 10-digit formats (starting with 6,7,8,9),
     * stripping +91, 0 prefixes, spaces, brackets, and dashes.
     */
    fun normalize(rawInput: String): String {
        // Strip non-digit characters except leading plus
        var cleaned = rawInput.trim().replace(Regex("[\\s\\-\\(\\)\\.]"), "")

        // Remove international India prefix +91
        if (cleaned.startsWith("+91")) {
            cleaned = cleaned.substring(3)
        } else if (cleaned.startsWith("91") && cleaned.length == 12) {
            cleaned = cleaned.substring(2)
        } else if (cleaned.startsWith("0") && cleaned.length == 11) {
            cleaned = cleaned.substring(1)
        }

        return cleaned
    }

    /**
     * Validates whether a phone number is valid.
     * Checks Indian standard (10 digits starting with 6-9) or standard 7-15 digit E.164 phone.
     */
    fun validateSingle(name: String, rawPhone: String): ValidatedNumber {
        if (rawPhone.isBlank()) {
            return ValidatedNumber(name, rawPhone, "", false, "Empty phone number")
        }

        val normalized = normalize(rawPhone)

        // Check if only numeric
        if (!normalized.matches(Regex("^[0-9]+$"))) {
            return ValidatedNumber(name, rawPhone, normalized, false, "Contains invalid symbols")
        }

        // Indian 10-digit mobile check: must be 10 digits starting with 6, 7, 8, or 9
        if (normalized.length == 10) {
            val firstDigit = normalized.first()
            if (firstDigit in listOf('6', '7', '8', '9')) {
                return ValidatedNumber(name, rawPhone, normalized, true)
            } else {
                return ValidatedNumber(name, rawPhone, normalized, false, "10-digit number must start with 6, 7, 8, or 9")
            }
        }

        // General fallback for international numbers (between 8 and 15 digits)
        if (normalized.length in 8..15) {
            return ValidatedNumber(name, rawPhone, normalized, true)
        }

        return ValidatedNumber(
            name,
            rawPhone,
            normalized,
            false,
            "Invalid length (${normalized.length} digits, expected 10 digits)"
        )
    }

    /**
     * Analyzes an imported list of raw name/phone pairs and produces a comprehensive report.
     */
    fun validateList(entries: List<Pair<String, String>>, existingPhones: Set<String> = emptySet()): ValidationReport {
        val validList = mutableListOf<ValidatedNumber>()
        val duplicatesList = mutableListOf<ValidatedNumber>()
        val invalidList = mutableListOf<ValidatedNumber>()

        val seenInCurrentBatch = mutableSetOf<String>()

        for ((name, rawPhone) in entries) {
            val result = validateSingle(name, rawPhone)
            if (!result.isValid) {
                invalidList.add(result)
            } else {
                val phone = result.normalizedPhone
                if (seenInCurrentBatch.contains(phone) || existingPhones.contains(phone)) {
                    duplicatesList.add(result.copy(rejectionReason = "Duplicate phone number in queue"))
                } else {
                    seenInCurrentBatch.add(phone)
                    validList.add(result)
                }
            }
        }

        return ValidationReport(
            totalRows = entries.size,
            validNumbers = validList,
            duplicates = duplicatesList,
            invalidNumbers = invalidList
        )
    }
}
