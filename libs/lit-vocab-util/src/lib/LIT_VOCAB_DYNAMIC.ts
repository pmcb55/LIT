/**
 * Copyright (c) 2026 Pat McBennett
 * SPDX-License-Identifier: LicenseRef-All-Rights-Reserved
 *
 * This source code is proprietary and confidential.
 * Unauthorized copying, modification, or distribution is strictly prohibited.
 */

import { type LitVocab } from './LitVocab.js';
import { type LitPrefixAndIri } from './LitPrefixAndIri.js';

/**
 * We provide this vocab to allow the LIT itself generate individual vocab
 * terms dynamically at runtime, as those terms will need a
 * containing/defining vocabulary.
 *
 * Examples include components where the developer just wants to provide a
 * string description for their Host Component (i.e., the easiest possible
 * thing for them to get away with 'for now'), rather than having to mint an
 * IRI (and a corresponding containing vocabulary), as we fully recognize that
 * minting IRIs is indeed a burden for any developer (and can therefore be yet
 * another small barrier to their adoption of RDF generally).
 */
export class LIT_VOCAB_DYNAMIC implements LitVocab {
  static readonly PREFERRED_PREFIX: string = 'lit_dyn';

  // TODO: PMcB55: Could certainly consider changing this to an actual
  // LIT-domain-hosted resolvable base URL, which might be useful to monitor
  // for actual HTTP GET requests, i.e., devs or client apps trying to
  // understand or discover 'What the heck is this LIT Host Component
  // thing...!?'.
  // But that would need to consider the obvious name-clash problem - i.e.,
  // if two devs both pick "My app" as their app's host component string
  // and then both devs think the single resolveable IRI is somehow 'their
  // app's'!
  static readonly NAMESPACE_IRI: string = 'test://w3id.org/lit/vocab/DYNAMIC/';

  static PREFERRED_PREFIX_NAMESPACE_IRI_MAPPING: LitPrefixAndIri = {
    prefix: LIT_VOCAB_DYNAMIC.PREFERRED_PREFIX,
    iri: LIT_VOCAB_DYNAMIC.NAMESPACE_IRI,
  };

  get _preferredPrefix(): string {
    return LIT_VOCAB_DYNAMIC.PREFERRED_PREFIX;
  }

  get _namespaceIri(): string {
    return LIT_VOCAB_DYNAMIC.NAMESPACE_IRI;
  }

  get _vocabClazz(): object {
    return LIT_VOCAB_DYNAMIC;
  }

  NS(localName: string): string {
    return `${LIT_VOCAB_DYNAMIC.NAMESPACE_IRI}${localName}`;
  }
}

export const VOCAB_LIT_DYNAMIC_instance = new LIT_VOCAB_DYNAMIC();
