package com.callqueue.app.util

object CsvParser {

    /**
     * Parses raw pasted text or CSV file content into a list of Pair(name, phoneNumber).
     */
    fun parse(input: String): List<Pair<String, String>> {
        val lines = input.lines().map { it.trim() }.filter { it.isNotBlank() }
        if (lines.isEmpty()) return emptyList()

        val results = mutableListOf<Pair<String, String>>()

        // Check if first line is a CSV header
        val firstLine = lines.first().lowercase()
        val delimiter = detectDelimiter(firstLine)
        val firstLineTokens = firstLine.split(delimiter).map { it.trim().trim('"', '\'') }

        var nameColIndex = -1
        var phoneColIndex = -1

        for (i in firstLineTokens.indices) {
            val token = firstLineTokens[i]
            if (token in listOf("phone", "phonenumber", "mobile", "contact", "number", "tel", "cell")) {
                phoneColIndex = i
            }
            if (token in listOf("name", "customer", "fullname", "contactname", "client")) {
                nameColIndex = i
            }
        }

        val hasHeader = phoneColIndex != -1 || nameColIndex != -1
        val startIndex = if (hasHeader) 1 else 0

        for (i in startIndex until lines.size) {
            val line = lines[i]
            val rowDelimiter = detectDelimiter(line)
            val cols = line.split(rowDelimiter).map { it.trim().trim('"', '\'') }

            if (hasHeader) {
                val phone = if (phoneColIndex != -1 && phoneColIndex < cols.size) cols[phoneColIndex] else ""
                val name = if (nameColIndex != -1 && nameColIndex < cols.size) cols[nameColIndex] else ""
                if (phone.isNotBlank()) {
                    results.add(Pair(name, phone))
                }
            } else {
                // Heuristic: If 2 columns, check which one looks like phone
                if (cols.size >= 2) {
                    val col0IsPhone = cols[0].any { it.isDigit() } && cols[0].length >= 7
                    val col1IsPhone = cols[1].any { it.isDigit() } && cols[1].length >= 7

                    if (col1IsPhone && !col0IsPhone) {
                        results.add(Pair(cols[0], cols[1]))
                    } else if (col0IsPhone && !col1IsPhone) {
                        results.add(Pair(cols[1], cols[0]))
                    } else {
                        results.add(Pair(cols[0], cols[1]))
                    }
                } else if (cols.size == 1) {
                    results.add(Pair("", cols[0]))
                }
            }
        }

        return results
    }

    private fun detectDelimiter(line: String): String {
        return when {
            line.contains(",") -> ","
            line.contains(";") -> ";"
            line.contains("\t") -> "\t"
            else -> ","
        }
    }
}
