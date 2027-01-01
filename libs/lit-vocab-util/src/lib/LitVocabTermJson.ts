/**
 * Copyright (c) 2026 Pat McBennett
 * SPDX-License-Identifier: LicenseRef-All-Rights-Reserved
 *
 * This source code is proprietary and confidential.
 * Unauthorized copying, modification, or distribution is strictly prohibited.
 */

import type { DataFactory, Literal, NamedNode } from '@rdfjs/types';

import {
  type LitVocabTerm,
  LIT_DEFAULT_LOCALE,
  LIT_MARKER_NO_LOCALE,
  LIT_DELIMITER_PLACEHOLDER_START,
  LIT_DELIMITER_PLACEHOLDER_END,
} from './LitVocabTerm.js';

import { LitVocab } from './LitVocab.js';

import { extractIriLocalName, pluralize } from './LitVocabUtil.js';

// We could import generated vocabs that use only pure JS/TS strings, e.g.:
//    import { RDF } from '../../../Generated/SourceCodeArtifacts/TypeScript-string/GeneratedVocab/RDF';
// ...but is it really worth it just for a handful of very common (and more
// particularly, standardized!) vocab namespaces...? I really don't think so,
// so we just hard-code these few standard namespace IRIs that we need
// instead.

// Standard namespaces.
const RDF_NS = 'http://www.w3.org/1999/02/22-rdf-syntax-ns#';
const RDFS_NS = 'http://www.w3.org/2000/01/rdf-schema#';
const OWL_NS = 'http://www.w3.org/2002/07/owl#';

// Array of RDF types that we consider 'Classes'.
const RDF_TYPE_CLASS = [`${RDFS_NS}Class`, `${OWL_NS}Class`];

// Array of RDF types that we consider 'Properties'.
const RDF_TYPE_PROPERTY = [
  `${RDF_NS}Property`,
  `${OWL_NS}Property`,
  `${OWL_NS}ObjectProperty`,
  `${OWL_NS}AnnotationProperty`,
  `${OWL_NS}TransitiveProperty`,
  `${OWL_NS}FunctionalProperty`,
  `${OWL_NS}InverseFunctionalProperty`,
  `${OWL_NS}SymmetricProperty`,
];

/**
 * Class to represent an instance of a single vocabulary term using a very
 * simple, but very LIT-specific, JSON structure.
 *
 * We do this very deliberately to implement the LIT's vocab term interface
 * with the least possible number of dependencies - i.e., only the bare
 * minimum of RDF/JS type interfaces.
 *
 * This Turtle snippet may help illustrate what this class supports:
 *
 *   prefix rdf:  <http://www.w3.org/1999/02/22-rdf-syntax-ns#>
 *   prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#>
 *   prefix skos: <http://www.w3.org/2004/02/skos/core#>
 *   prefix ex:   <http://example.com/>
 *
 *   ex:name a rdf:Property ;
 *     rdfs:label "Name" ;
 *     rdfs:label "First name"@en ;
 *     rdfs:label "Nombre"@es ;
 *     rdfs:comment "A person's first name"@en .
 *
 *   ex:errNameTooLong a rdfs:Literal ;
 *     skos:definition "Name must be less than [{0}] characters, but value [{1}] has [{2}]."@en .
 *
 * TODO: PMcB: We haven't implemented the browser local storage support here
 * yet, but here's the basic idea:
 *
 * We can also take a reference to a context storage instance, which can
 * contain various contextual information, such as the current locale, or
 * language settings for an interaction that can be used to lookup context at
 * runtime (e.g. to look up the locale for a term's label at runtime if one is
 * not explicitly asked for).
 *
 * Note:
 *  - We want instances of this class to be usable directly as NamedNode's.
 *  - Classes can only extend a single class, so we can't extend a base class
 *    *and* a NamedNode implementation...
 *  - ...so we can't have a generic implementation class that is agnostic to
 *    RDF/JS implementation (e.g., N3, rdf-data-factory, graphy, etc.).
 */
export class LitVocabTermJson implements LitVocabTerm {
  // Our reference back to the vocab that defines this term needs to be set
  // *AFTER* construction, so allow 'undefined' for our constructor.
  protected _vocab: LitVocab | undefined;

  protected _iriAsString: string;
  protected _termMetadata: never;
  protected strict: boolean;

  protected _mandatory: boolean;
  protected _languages: string[];
  protected _enableLanguageFallback: boolean;

  /**
   * Constructor.
   *
   * Note: There's no point in accepting NamedNode instances for the IRI (as
   * opposed to just a string), since we extend a NamedNode implementation
   * whose interface requires a string in it's factory method anyway.
   *
   * @param iriAsString the IRI for this vocabulary term
   * @param termMetadata our LIT-proprietary structure - just a blob of JSON
   */
  constructor(iriAsString: string, termMetadata: never) {
    this._vocab = undefined;
    this._iriAsString = iriAsString;
    this._termMetadata = termMetadata;
    this.strict = false;

    // ESLint forces us to initialize this state (even though we set it in our
    // 'reset state function' too, so the values here don't really matter!).
    // Yeah, we could disable the ESLint errors here, but this seems slightly
    // less-bad!
    this._mandatory = false;
    this._languages = [LIT_MARKER_NO_LOCALE];
    this._enableLanguageFallback = true;

    this.resetState();
  }

  /**
   * Resets our internal state - defaults to optional (thereby allowing
   * language fallback), and 'no locale' as the preferred language.
   */
  resetState() {
    this._mandatory = false;
    this._languages = [LIT_MARKER_NO_LOCALE];
    this._enableLanguageFallback = true;
  }

  get vocab(): LitVocab {
    if (!this._vocab) {
      throw new Error(
        `Attempt to get the vocabulary reference for vocab term [${this._iriAsString}], but this term was never provided with any vocabulary reference (presumably because it was created manually, in isolation from a containing vocab).`
      );
    }
    return this._vocab;
  }

  setVocab(vocab: LitVocab): this {
    this._vocab = vocab;
    return this;
  }

  get localName(): string {
    return extractIriLocalName(this._iriAsString);
  }

  /**
   * We use a marker for no-language literals, so this handles that marker
   * and returns the correct RDF language tag for 'no-locale' (i.e., ''), or
   * the actual language tag if one was set.
   *
   * We use a marker because the empty string is the value passed to the
   * RDF/JS Literal interface to denote a 'no locale' string value, but an
   * empty string is 'falsey', so we'd rather not rely on it maintaining it's
   * important RDF meaning.
   *
   * @param overrideLanguages (optional) array of languages to override our internal array
   * @returns {string}
   */
  handleNoLanguageTag(overrideLanguages?: string[]): string[] {
    const languagesToUse = overrideLanguages
      ? overrideLanguages
      : this._languages;
    return languagesToUse.map((language) =>
      language === LIT_MARKER_NO_LOCALE ? '' : language
    );
  }

  //
  // Implement the simple RDF/JS NamedNode interface (so we can use instances
  // of this class natively in RDF/JS methods expecting NamedNodes).
  //

  /**
   * RDF/JS interface method to return the term type.
   */
  get termType(): 'NamedNode' {
    return 'NamedNode';
  }

  /**
   * RDF/JS interface method to return the term value (i.e., it's IRI) as a
   * string.
   */
  get value(): string {
    return this._iriAsString;
  }

  /**
   *
   * RDF/JS interface method to check term equality.
   *
   * @param other the other term to compare ourselves against
   * @returns true is equal, else false
   */
  equals(other: NamedNode<string>): boolean {
    // PMcB: TODO: No longer 'overrides', but look into what we should be doing here...
    // override equals(other: NamedNode<string>): boolean {
    return this._iriAsString === other.value;
  }

  /**
   * Set our internal mandatory flag - i.e. throws if no value when we attempt
   * to 'get' a value.
   **/
  get mandatory(): this {
    this._mandatory = true;
    return this;
  }

  /**
   * Set our internal mandatory flag to false (i.e., do NOT throw if no value
   * when we attempt to 'get' a value).
   **/
  get optional(): this {
    this._mandatory = false;
    return this;
  }

  /**
   * Enable our internal language fallback flag.
   **/
  get enableLanguageFallback(): this {
    this._enableLanguageFallback = true;
    return this;
  }

  /**
   * Disable our internal language fallback flag.
   **/
  get disableLanguageFallback(): this {
    this._enableLanguageFallback = false;
    return this;
  }

  get seeAlso(): Set<string> {
    const result = new Set<string>(this._termMetadata['rdfs:seeAlso']);

    if (result.size === 0 && this._mandatory) {
      throw new Error(
        `No 'rdfs:seeAlso' values defined for the vocab term [${this._iriAsString}], yet a value is expected as mandatory.`
      );
    }

    return result;
  }

  get type(): Set<string> {
    const result = new Set<string>(this._termMetadata['rdf:type']);

    if (result.size === 0 && this._mandatory) {
      throw new Error(
        `No 'rdf:type' values defined for the vocab term [${this._iriAsString}], yet a value is expected as mandatory.`
      );
    }

    return result;
  }

  get isDefinedBy(): Set<string> {
    const result = new Set<string>(this._termMetadata['rdfs:isDefinedBy']);

    if (result.size === 0 && this._mandatory) {
      throw new Error(
        `No 'rdfs:isDefinedBy' values defined for the vocab term [${this._iriAsString}], yet a value is expected as mandatory.`
      );
    }

    return result;
  }

  // Simple convenience accessor for requesting English in subsequent getters.
  get asEnglish(): this {
    return this.asLanguage(['en']);
  }

  get isConstant(): boolean {
    return this._termMetadata['skos:definition'] !== undefined;
  }

  get asConstantString(): string {
    const rawMessage =
      this.disableLanguageFallback.asNoLanguage.messageWithoutParams;
    if (rawMessage === undefined) {
      const message = `Cannot treat this vocab term [${this._iriAsString}] as a constant string, as constants must have a single plain literal definition (i.e., be of type 'XSD:string'), but this term doesn't have one.`;
      // console.log(message);
      throw new Error(message);
    }

    return rawMessage;
  }

  asConstantStringLiteral(dataFactory: DataFactory): Literal {
    return dataFactory.literal(this.asConstantString);
  }

  asConstantNamedNode(dataFactory: DataFactory): NamedNode {
    const rawMessage =
      this.disableLanguageFallback.asNoLanguage.messageWithoutParams;
    if (rawMessage === undefined) {
      const message = `Cannot treat this vocab term [${this._iriAsString}] as a constant NamedNode, as constants must have a single plain literal definition (i.e., be of type 'XSD:string'), but this term doesn't have one.`;
      // console.log(message);
      throw new Error(message);
    }

    return dataFactory.namedNode(rawMessage);
  }

  // Explicitly named accessor for getting the IRI of this term as a string.
  get iriAsString(): string {
    return this._iriAsString;
  }

  /**
   * Factor out common code for handling missing values when mandatory values
   * expected.
   *
   * @param result the result so far
   * @param languages the actual language tag we used
   * @param kindOfValue the 'kind' of value being requested
   * @returns the result or 'undefined' if optional and missing (or we throw is mandatory and missing)
   */
  private handleNoValueIfMandatory(
    result: string | undefined,
    languages: string[],
    kindOfValue: string
  ): string | undefined {
    if (!result) {
      const languageDetail =
        languages.length === 1 && languages[0] === ''
          ? 'with no language tag'
          : `with preferred language tag${pluralize(
              languages
            )} [${languages.join(', ')}]`;

      if (this._mandatory) {
        throw new Error(
          `No ${kindOfValue} ${languageDetail} defined for the vocab term [${this._iriAsString}], yet a value is expected as mandatory.`
        );
      }

      return undefined;
    }

    return result;
  }

  lookupLanguageOrFallbackToEnglishOrNoLanguage(
    valueArray: never,
    languages: string[]
  ): string | undefined {
    if (!valueArray) {
      return undefined;
    }

    const foundLanguage = languages.find(
      (language) => valueArray[language] && valueArray[language][0]
    );
    if (foundLanguage !== undefined) {
      return valueArray[foundLanguage][0];
    }

    if (!this._enableLanguageFallback) {
      return undefined;
    }

    let message =
      valueArray[LIT_DEFAULT_LOCALE] && valueArray[LIT_DEFAULT_LOCALE][0];
    if (message) {
      this._languages = [LIT_DEFAULT_LOCALE];
    } else {
      message = valueArray[''] && valueArray[''][0];
      if (message) {
        this._languages = [LIT_MARKER_NO_LOCALE];
      }
    }

    return message;
  }

  get label(): string | undefined {
    const languageTags = this.handleNoLanguageTag();

    const result = this.lookupLanguageOrFallbackToEnglishOrNoLanguage(
      this._termMetadata['rdfs:label'],
      languageTags
    );

    return this.handleNoValueIfMandatory(
      result,
      languageTags,
      "label (i.e., 'rdfs:label')"
    );
  }

  get comment(): string | undefined {
    const languageTags = this.handleNoLanguageTag();

    const result = this.lookupLanguageOrFallbackToEnglishOrNoLanguage(
      this._termMetadata['rdfs:comment'],
      languageTags
    );

    return this.handleNoValueIfMandatory(
      result,
      languageTags,
      "comment (i.e., 'rdfs:comment')"
    );
  }

  get isRdfClass(): boolean {
    if (!this._termMetadata['rdf:type']) {
      return false;
    }

    // Spread our types Set into an array to find the first (if any)
    // occurrence of array of matching types.
    return (
      Array.from(this._termMetadata['rdf:type']).find((rdfType) =>
        RDF_TYPE_CLASS.includes(rdfType as string)
      ) !== undefined
    );
  }

  get isRdfProperty(): boolean {
    if (!this._termMetadata['rdf:type']) {
      return false;
    }

    // Spread our types Set into an array to find the first (if any)
    // occurrence of array of matching types.
    return (
      Array.from(this._termMetadata['rdf:type']).find((rdfType) =>
        RDF_TYPE_PROPERTY.includes(rdfType as string)
      ) !== undefined
    );
  }

  /**
   * Get the IRI of this term as a String (means we can treat this object
   * instance as a string more easily).
   *
   * Note: This is *NOT* an accessor, but deliberately overriding the
   * 'toString()' method on the base Object.
   */
  toString(): string {
    return this._iriAsString;
  }

  asLanguage(languages?: string[]): this {
    // An empty or non-existent string is converted to the 'No Locale' marker.
    this._languages = languages || [LIT_MARKER_NO_LOCALE];
    return this;
  }

  /**
   * Alias for setting 'no locale'.
   */
  get asNoLanguage(): this {
    return this.asLanguage();
  }

  get messageWithoutParams(): string | undefined {
    const languageTags = this.handleNoLanguageTag();

    const result = this.lookupLanguageOrFallbackToEnglishOrNoLanguage(
      this._termMetadata['skos:definition'],
      languageTags
    );

    return this.handleNoValueIfMandatory(
      result,
      languageTags,
      "message (i.e., 'skos:definition')"
    );
  }

  /**
   * Attempts to return a message in the specified language, regardless of our
   * current internal language choice.
   *
   * @param languagesOverride the language to use,
   * @returns the raw message string in the specified language (if one exists)
   */
  messageWithoutParamsInLanguage(
    languagesOverride: string[]
  ): string | undefined {
    const languageTags = this.handleNoLanguageTag(languagesOverride);

    const result = this.lookupLanguageOrFallbackToEnglishOrNoLanguage(
      this._termMetadata['skos:definition'],
      languageTags
    );

    return this.handleNoValueIfMandatory(
      result,
      languageTags,
      "message (i.e., 'skos:definition')"
    );
  }

  /**
   * Note: Doesn't yet handle replacing multiple uses of say {1} in a single
   * string, which I guess it should...!?
   *
   * @param rest array of values to be used to replace placeholders in
   * the looked-up message.
   * @returns {*}
   */
  messageWithParams(...rest: string[]): string | undefined {
    // First retrieve the message in it's raw form (i.e., with all it's
    // placeholders in place (we'll replace them below!)).
    let messageWithParams = this.messageWithoutParams;

    if (messageWithParams) {
      const paramsRequired =
        messageWithParams.split(LIT_DELIMITER_PLACEHOLDER_START).length - 1;
      if (paramsRequired !== rest.length) {
        throw new Error(
          `Setting parameters on LIT Vocab Term message with IRI [${
            this._iriAsString
          }] and value [${messageWithParams}] in language${pluralize(
            this._languages.length
          )} [${this._languages}], but it requires [${paramsRequired}] param${
            paramsRequired === 1 ? '' : 's'
          } and we received [${rest.length}], which ${pluralize(
            rest.length,
            'was',
            'were'
          )} [${rest.join(', ')}].`
        );
      }

      for (let i = 0; i < rest.length; i++) {
        const marker = `${LIT_DELIMITER_PLACEHOLDER_START}${i}${LIT_DELIMITER_PLACEHOLDER_END}`;
        messageWithParams = messageWithParams.replace(marker, rest[i]);
      }
    }

    return messageWithParams;
  }

  messageWithParamsInLanguage(
    languages: string[],
    ...rest: string[]
  ): string | undefined {
    return this.asLanguage(languages).messageWithParams(...rest);
  }
}
