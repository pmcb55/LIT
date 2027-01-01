/**
 * Copyright (c) 2027 Pat McBennett
 * SPDX-License-Identifier: MIT
 */

/**
 * Interface to represent the basic aspects of an RDF vocabulary.
 *
 * Individual terms in a vocab are expected to reference back to their
 * containing vocab, but this vocab interface does not (yet) provide any means
 * to enumerate or iterate over the terms it contains or defines.
 */
export interface LitVocab {
  get _preferredPrefix(): string;
  get _namespaceIri(): string;

  /**
   * Returns a full vocab IRI given just the specified local name.
   *
   * Useful when a developer wants to reference a term that was not included
   * in a generated source code artifact (e.g., when importing a generated
   * artifact from a old version of a vocabulary that didn't yet contain a new
   * term).
   *
   * @param localName the local name of the full term IRI to return
   */
  NS(localName: string): string;

  /**
   * Each vocab instance implements this method to provide a reference back to
   * itself.
   *
   * This is to allow any instance of an individual vocab term to reference
   * back to its containing vocab class (so that we can very easily get from
   * any instance of an individual vocab term to that term's vocab's preferred
   * prefix, or it's namespace IRI, or any other metadata from that containing
   * vocab).
   */
  get _vocabClazz(): object;
}
