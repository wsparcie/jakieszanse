import { createInterface } from 'readline'
import { Readable } from 'stream'

/**
 * Reads a CSV in ELA's format: `;` between values, values in double quotes, `""` for a
 * quote inside a value. Yields one object per row, keyed by the header. Streams line by
 * line, so the 225 MB graduates file never sits in memory as a whole.
 */
export async function* readCsv(
  input: Readable,
  delimiter = ';',
): AsyncGenerator<Record<string, string>> {
  const lines = createInterface({ input, crlfDelay: Infinity })
  let header: string[] | null = null
  let pending = ''

  for await (const line of lines) {
    // A quoted value may contain a line break: keep reading until the quotes balance.
    const text = pending ? `${pending}\n${line}` : line
    if (countQuotes(text) % 2 === 1) {
      pending = text
      continue
    }
    pending = ''
    if (!text) continue

    const values = parseCsvLine(text, delimiter)
    if (!header) {
      header = values.map((v, i) => (i === 0 ? v.replace(/^﻿/, '') : v))
      continue
    }
    const row: Record<string, string> = {}
    header.forEach((name, i) => (row[name] = values[i] ?? ''))
    yield row
  }
}

/** Splits one CSV record into values. */
export function parseCsvLine(line: string, delimiter = ';'): string[] {
  const values: string[] = []
  let value = ''
  let quoted = false

  for (let i = 0; i < line.length; i++) {
    const char = line[i]
    if (quoted) {
      if (char === '"' && line[i + 1] === '"') {
        value += '"'
        i++
      } else if (char === '"') {
        quoted = false
      } else {
        value += char
      }
    } else if (char === '"') {
      quoted = true
    } else if (char === delimiter) {
      values.push(value)
      value = ''
    } else {
      value += char
    }
  }
  values.push(value)
  return values
}

function countQuotes(text: string) {
  let count = 0
  for (const char of text) if (char === '"') count++
  return count
}
