/**
 * Copyright (c) 2026 Pat McBennett
 * SPDX-License-Identifier: LicenseRef-All-Rights-Reserved
 *
 * This source code is proprietary and confidential.
 * Unauthorized copying, modification, or distribution is strictly prohibited.
 */

/**
 * Holds an association between a prefix and an IRI (for example, as used in
 * Turtle/Trig syntax to make long IRIs more human-readable).
 *
 * This type can certainly be used in vocabs, but there's nothing
 * vocab-specific about it, so it can be used anywhere we wish to associate a
 * prefix with an IRI.
 *
 * Note: We considered using the term 'URL' here istead of 'IRI' as we also
 * wish to convey the 'Web look-up-able-ness' of the value, as currently are specific
 * use-cases are:
 *  - Vocabulary namespace IRIs (which we wish to encourage developers to make
 *    resolveable (although technically they don't need to be)).
 *  - Host component entrypoints, which by definition need to be resolveable.
 */
export interface LitPrefixAndIri {
  prefix: string;
  iri: string;
}
