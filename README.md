# What is the Linked-data Integration Toolkit (the LIT)?

The LIT supports Production-grade, Enterprise-ready [Linked Data](https://5stardata.info/en/) right from the very get-go - even for those completely new to Linked Data.

It fills a long-standing, and well-known [lack of developer tooling](https://www.linkedin.com/feed/update/urn:li:share:7428826228943503360/) to ease working with 'Graph Data', specifically the W3C standard type of graph data, i.e., RDF.

## How's it 'different'?

It's deliberately very opinionated - and it implements those opinions (in runnable TypeScript code) so you don't have to 'decide'. Think 'Prettier for RDF'!

### If you know RDF already...

For the RDF-aware among you, the LIT basically codifies (in TypeScript) these [conventions](#the-lit-conventions).

### Importance of being so opinionated

This opinionated approach is in direct contrast to the typical 'Make RDF easier' library approach of trying to start out 'super simple', e.g., with just triples (instead of quads); using terms from FOAF or Schema.org (neither are suitable for real-world Enterprise Production use-cases); that can use Blank Nodes (for lists, or nested entities, but which result in non-resolvable IDs and have a large number of 'bite-you-in-the-ass-down-the-line' consequences); that don't support multiple languages (even though multi-lingual support has always been notoriously difficult to 'add later' to any system); that try and 'hide' the fundamental difference between language strings and non-language strings (the LIT deliberately forces you be explicit, but makes it super-easy to do so).

Other approaches to RDF adoption also tend to completely ignore the fundamental importance of vocabularies and the terms they contain. Instead they tend to simply hard-code the IRIs of vocab terms as string literals (perhaps adding the trivial baby-step of providing a namespace function to prevent duplicating the same namespace in each term's IRI 'string'). 

This approach always completely ignores the important metadata typically associated with vocab terms (e.g., the labels, comments, types, 'see also' references, version info, etc.)

The LIT in contrast provides intuitive and comprehensive vocab and term support from the very get-go. This provides foundational support for all logging, error handling, auditing, monitoring, and application data support (of course!). You automatically get full multi-lingual support, with full access to all the metadata for each and every vocabulary term referenced throughout any system.

# Updating the LIT vocabs in local quadstores (e.g., GraphDB on laptop, Fuseki on Raspberry Pi)

First, make sure we update the Pi with all code from the laptop (e.g., './copyAndRunDemoServer.sh').

//
// Copy MISSING BITS from LAPTOP to PI remotely from anywhere!
//
sshpass -f ~/Work/RaspberryPi/pi_password.txt rsync -az --delete -e "ssh -p 2222 -o ConnectTimeout=10 -o ServerAliveInterval=5 -o ServerAliveCountMax=3" /home/pmcb/Work/Projects/Dev/nx/pmcb55/dist/apps/node/lit-node-demo-server/ pmcb55@188.141.84.22:/home/pmcb55/Work/Lit/lit-node-demo-server/

Run Script (run from the Pi itself) to copy vocabs from Pi's local file to running Fuseki server:
./loadVocabData.sh

On laptop:

- Browse to 'localhost:7200'
- Select 'LIT_Vocab' repository,.
- Run 'CLEAR ALL'.
- Re-import local vocab files from:
  /home/pmcb/Work/Projects/Dev/nx/pmcb55/libs/lit-shared-asset/asset/rdf/vocab/lit-core/CopyOfVocab/lit-core.ttl
  /home/pmcb/Work/Projects/Dev/nx/pmcb55/libs/lit-shared-asset/asset/rdf/vocab/lit-core/CopyOfVocab/lit-message.ttl
  /home/pmcb/Work/Projects/Dev/nx/pmcb55/libs/lit-shared-asset/asset/rdf/vocab/lit-core/CopyOfVocab/lit-test.ttl
  /home/pmcb/Work/Projects/Dev/nx/pmcb55/libs/lit-shared-asset/asset/rdf/vocab/lit-demo/CopyOfVocab/lit-demo-node-server.ttl

### Reset commands

node ../../../Tools/artifact-generator/dist/index.js generate --vocabListFile ./libs/lit-shared-asset/asset/rdf/vocab/lit-core/vocab-lit-core.yml --outputDirectory ./libs/vocab-lit-core/src/lib --localCopyAsTurtleDirectory ./tmp/LOCAL_VOCABS_AS_TURTLE --force

node ../../../Tools/artifact-generator/dist/index.js generate --vocabListFile ./libs/lit-shared-asset/asset/rdf/vocab/lit-common/vocab-lit-common.yml --outputDirectory ./libs/vocab-lit-common/src/lib --localCopyAsTurtleDirectory ./tmp/LOCAL_VOCABS_AS_TURTLE --force

node ../../../Tools/artifact-generator/dist/index.js generate --vocabListFile ./libs/lit-shared-asset/asset/rdf/vocab/lit-demo/vocab-lit-demo.yml --outputDirectory ./libs/vocab-lit-demo/src/lib --localCopyAsTurtleDirectory ./tmp/LOCAL_VOCABS_AS_TURTLE --force

### Releasing a new version of all LIT libraries

Use the npm release scripts from the project root. Each script bumps all library
versions, rebuilds, and publishes to the registry in one step — with a
confirmation prompt before anything is committed.

Publish to the **local Verdaccio registry** (default):

```sh
npm run release:patch   # 0.1.0 → 0.1.1
npm run release:minor   # 0.1.0 → 0.2.0
npm run release:major   # 0.1.0 → 1.0.0
```

Publish to the **remote registry**, pass it as a second argument via `--`:

```sh
npm run release:patch -- https://pmcb.me/registry/
```

### Run the LIT Demo

Run DEV, Laptop, CLEAR ALL Storage (debug skolems):
LANG="en, es, fr" DEMO_NODE_SERVER_ENV="Dev" QUADSTORE_REPO="http://localhost:7200/repositories/LIT_Demo" QUADSTORE_UPDATE="/statements" QUADSTORE_CLEAR_ALL="true" SKOLEM_RESOLVABLE="false" SKOLEM_UUID="false" nx run @pmcb55/lit-demo-node-server:serve

Run DEV, Laptop, CLEAR ALL Storage (debug skolems):
LANG="en, es, fr" DEMO_NODE_SERVER_ENV="Dev" QUADSTORE_REPO="http://localhost:7200/repositories/LIT_Demo" QUADSTORE_UPDATE="/statements" QUADSTORE_CLEAR_ALL="true" SKOLEM_RESOLVABLE="false" SKOLEM_UUID="false" npx nx serve @pmcb55/lit-node-demo-server

Run PRODUCTION, Laptop, CLEAR ALL Storage (fully resolveable skolems):
LANG="en, es, fr" DEMO_NODE_SERVER_ENV="Prod" QUADSTORE_REPO="http://localhost:7200/repositories/LIT_Demo" QUADSTORE_UPDATE="/statements" QUADSTORE_CLEAR_ALL="true" SKOLEM_RESOLVABLE="true" SKOLEM_UUID="true" nx run @pmcb55/lit-demo-node-server:serve

Run PRODUCTION, Pi, CLEAR ALL Storage (fully resolveable skolems):
LANG="en, es, fr" DEMO_NODE_SERVER_ENV="Prod" QUADSTORE_REPO="http://localhost:3030/LIT_Demo" QUADSTORE_UPDATE="/update" QUADSTORE_CLEAR_ALL="true" SKOLEM_RESOLVABLE="true" SKOLEM_UUID="true" node main

# Builds everything in one go! Puts it all in /dist, ready to be copied directly to Pi.

npx nx build lit-demo-node-server

npx nx run-many --all --target=test --output-style=stream -- --silent --slowTestThreshold=30

npx nx test lit-vocab-util --bail

npx nx test lit-datasetcore-util --bail

npx nx test lit-dataset --bail

npx nx test lit-dataset-n3 --bail

# So what's _NEW_ about the LIT?

- It's very deliberately very opinionated (e.g., recommends and uses gist as the starting-point Upper Ontology (as well as reusing gist's naming conventions and fully implementing gist's Ordered Collections and Workflows), no Blank Nodes (skolems instead), fully quad-based (not triples, so TriG support, not Turtle!), 100% TypeScript with very minimal typing (just a tiny bit of generics), 100% branch code-coverage).

- Actually a set of completely independent layers - starting with a very basic vocab library, then a purely functional but comprehensive RDF/JS DatasetCore-only utility library, then the 'LIT magic' - a comprehensive, but easy-to-use, Class-based reference LitDataset implementation, and finally an extremely lightweight N3-specific implementation wrapper library called LitDatasetN3.

- Vocab support only requires pure JSON and basic RDF/JS type interfaces (provides simple Artifact Generator Handlebars templates).

- Fully based on RDF/JS DatasetCore interface - literally no RDF implementation dependency at all (unit tests use N3).

- Concept of stacked 'focus nodes' for Dataset, Named Graph, and Subject - greatly simplifying quad CRUD operations in datasets.

- Direct support for 'resolveability' of all IRI's (via the concept of 'Host Components', and leveraging skolems).

- Direct support for defining prefixes for all skolems (to help offset their inherent unwieldy readability).

- Heavily reformats RDF for HUGE readability improvements of (even moderately) complex RDF (via collapse-able Collections and local IRI references).

- Rendering - all dataset diagnostics can be console-directed, HTML-directed (with the default HTML leveraging the above 'resolve-ability' and skolems), and custom-directed.

- Fully 'contextual', with all metadata self-contained and user-extensible (e.g., for preferences, metadata, shapes, VC's, etc.), and context propagation from 'parent' to 'child' datasets.

- Supports optional and mandatory 'getters' - making API more explicit, and also less confusing and usage more concise (no need to check for 'undefined' results).

- Forces developers to be explicit on whether strings have language tags or not.

- Language string getters implement (based on preference, of course) a language fallback to English, and then to no-language.

#### LIT recommendations

- Always use HTTPS in new vocab Namespace IRIs.

- Always use trailing slash '/' instead of hash '#' in new vocab Namespace
  IRIs.

- Type (using 'RDF.type') all entities (e.g., the LIT explicitly types it's
  Named Graphs and Subjects).

- Use gist naming convention for Named Individuals (i.e., prefix with most
  specific type, e.g., all LIT preferences).

#### Unique LIT Conventions:

The LIT is opinionated - perhaps it's biggest strength! This means it
deliberately makes decisions for you, with each of these decisions then being
a 'LIT Convention'.

##### Default Graph handling

We need to be able to support working with non-LIT-aware RDF, meaning we have
to offer good support for Dataset containing Quads expressed in the Default
Graph.

But a bit like how we encourage skolemizing Blank Nodes, when we have a LIT Dataset with Quads in the Default Graph (which can only mean in the 'App Data' internal DatasetCore instance, since the LIT itself would never explicit use the Default Graph itself!), we deliberately generate and apply a LIT-defined skolem IRI as the Named Graph when serializing that Dataset (e.g., when writing to a quadstore, or expressing as TriG), and also explicitly type that Named Graph as being a LIT-specific 'Meant To Be The Default Graph'.

And correspondingly when parsing incoming RDF, we'll reverse that transformation.

We need to do this to preserve the uniqueness of each Dataset's individual, different, separate 'Default Graphs' when serializing and parsing them and from storage.


# The Biggest _STILL_ Unresolved RDF Problems/Issues Today?

Anyone advocating any technology (be it Blockchain, AI, or RDF) needs to be able to confidently answer the simple and direct question of, 'Why should I NOT use this technology?'. So for RDF adoption, here are the main 'NOT TO' reasons I'd seriously consider beforehand, followed by my suggestions to address or mitigate them.

1. The biggie - the 404 problem, broken links.
   The fact that domains are really only 'rented'. The root of the problem is DNS and it's CA's - i.e., 'Trust' (Anecdote: At my very first Inrupt 'Unconference' (with Michel de Jong) I proposed the topic 'Move My Pod'!)
   RDF's IRI portability problem: The fundamental HTTPS (and DNS) problem of only being able to 'rent' a domain. And even if the government of my birth gave me my own domain (at birth), what about the trackability of that IRI forever thereafter (i.e., wouldn't I need some form of 'tokenization' for 'this-one-time-only-anonymous-transaction', but yet if that is an IRI, then it MUST have a DNS domain - and is therefore trackable....!?).

   And No, DID's do NOT solve this problem at all - in fact, they're a DUD ([Are DIDs a DUD?](https://www.linkedin.com/posts/janvereecken_are-dids-a-dud-activity-7323968242257903617-x4zk/)). Also see Daniel Hardiman's (lengthy, and technical) post on ACDC's (i.e., although he's proud of his work on DIDs, he calls out their serious shortcomings).

   And No, I don't think JLINC's (laudable) ???? solves it either (as it only attempts to address the 'Individual Person ID IRI' issue, and not the elephant-in-the-room issue that is the trackability of all the other IRIs, all the instance IRIs - e.g., the IRI for 'Individual Person ID <X>'s HIV Test Results <Y>'!).

2. Vocab versioning (the very cool-looking PLOW project seems to have gone nowhere - d'oh!). But then gist is at version 13 - what lessons have been learnt? What companies have used gist the longest (and what have _they_ learnt)?

3. Vocab/Dataset licensing (the very cool-looking DALICC project went nowhere (I believe due to lack of ongoing funding, according to the 2 academic founders I asked _in person_ at some conference/symposium!).

4. The fundamental RDF/JS issue of the difference between Quad_Subject and Quad_NamedGraph types makes it awkward to have the Object of an RDF Quad refer to a Named Graph IRI (and this is further exacerbated by the notion of the 'Default Graph' too!).

5. The fundamental RDF difference between Named Nodes and Blank Nodes complicates everything. For instance, our utility method 'asIriTerm()' is named to try and simplify what it actually is, which is 'asNamedNodeOrBlankNode()'!

Pat's mitigations (i.e., "Please don't come to me with problems - come to me with answers!"):

1.  _Meet Dmitry in person_ - as my current best _thinking_ is to: 'Look into IPFS (or other DHT's)', as I can't see/FEEL that DID's are really a viable answer here (but still RDF => YES, as IRIs => 'Yes', but DID-IRIs => 'No _obvious_ value' (especially if not Blockchain(!)-based, so where's all the hype today on blockchains (e.g., Bruce Schneier/Davi)?)').

2.  Use the basic OWL terms, and consider adopting and extending PLOW (i.e., but re-namespace it!). And talk/discuss with 'gist' folks (it took 2 years for 'gist:Address', but they certainly got there!).

3.  Adopt and extend DALICC (i.e., but re-namespace it!). And talk/discuss/_DO_ with 'gist' folks (it took 2 years for 'gist:Address'!).

# The Linked data Integration Toolkit (LIT)

Welcome - it's time to LIT-up your data! Finally - a truly
Enterprise-grade, Production-ready developer toolkit for Linked Data!

The LIT eases using Linked Data (just Web-native graphs) to more
accurately represent the true complexities of your business, your customers,
and all the inherent (but today mostly implicit) relationships between them.

It naturally and automatically incorporates all the critical 'context' that
inherently, unavoidably, surrounds each and every action your business takes
(and not just with your customers and suppliers, but also internally between
your own internal Enterprise systems).

In this way, for the first time ever, the combination of Linked Data and the
LIT _finally_ provides a viable, truly Enterprise-grade foundation for genuine
digital transformation. A transformation that's truly interoperable (i.e.,
based on globally shared, understood, and resolveable vocabulary terms), truly
extensible (i.e., being inherently graph-based), and truly portable (i.e.,
with literally no vendor, or even specific implementation, lock-in
whatsoever).

And all this while being, remarkably, totally standards-based via the existing
family of W3C RDF specifications, and only the very basics from the de-facto
standards of the RDF/JS interfaces.

In practical terms, the LIT provides all of this via a single abstract
'LitDataset.d.ts' API. Of course, the LIT also provides a reference
implementation of that API (it wouldn't be much practical use otherwise!), and
this implementation is fully Enterprise-grade, being very specifically layered
into a hierarchy of separate libraries (all maintained within a single NX
monorepo), with the two lowest-level libraries (the vocabulary utility library
and the RDF/JS DatasetCore utility library) both being purely functional
RDF/JS-interfaces-dependent only TypeScript libraries (to provide simplicity,
immutability, debuggability, and ease-of-learning), while the higher-level
libraries are class-based to provide the essential ease-of-use for developers
that is so crucial to finally breaking through the long-standing inertia that
has held RDF back from mainstream adoption for _decades_.

And just to cap it all off, the LIT has been built from the ground up by
always maintaining a _100%_ branch-code-coverage test suite. (Interestingly
(and elegantly!), it's this test suite that currently is the only aspect of
the suite of LIT libraries that requires an RDF/JS implementation, and
currently we use the JavaScript industry-leading N3 implementation.)

## LIT Skolems (i.e., the identifiers for 'instances' of runtime things)

Principles for the definition of prefixes for 'instances' of runtime things (generally skolems), specifically:

- Instances of entire LIT Datasets (e.g., an IRI to uniquely identify an instance of a HTTPS request, or a response).
- Instances of Named Graphs (e.g., each and every specific RDF Named Graph within any specific instance of a dataset).
- Instances of Subjects (e.g., each and every specific RDF Subject within each and every specific Named Graph within any specific instance of a dataset).

(Note: 'Instances' of Predicates, Classes/Class types, and NamedIndividuals are all defined in Vocabularies, which is perfectly fine. But here we are talking specifically about 'instances' of dynamic entities that are (and _necessarily_ need to be) created/generated at runtime. So they specifically need to be distinct and separate from all other instances of those entities over time. This is what makes them so distinct from vocab terms, components, and entrypoint, all of which tend to be far more static in nature.

So a vocab (which indeed typically include a prefix and namespace IRI) is **not** a good place to expect terms defining instances of entities.

Instead, all we really need is an isolated 'Prefix' and 'NamespaceIRI' pair. For example:
For the NamedGraph instance:
<test://not-resolvable.com:9999/host/entrypoint/provided/explicitly/.well-known/lit_skolem/2ba40695_ba7f_4761_8ee9_66cbf1ec1c25>
...we would want a Host Component-specific prefix, like:

<pre>prefix lit_instance_<ShortHostID>_<ShortEntrypointID>: <test://not-resolvable.com:9999/host/entrypoint/provided/explicitly/.well-known/lit_skolem/></pre>

So really, the point here is that we need short-form 'strings' for both Host Components, and their (potential) Entrypoints.

One simple approach is to use the local name of the IRIs used for the Host and the Entrypoint.

A more sophisticated approach would use the fact that the LIT defines the concepts of 'Host Components' and 'Entrypoints' as LIT Vocab Terms, and so we can expect (in an ideal world!) that both would be defined in user-provided vocabs. And therefore we can define LIT conventions for these vocab terms to state that they should provide explicit short-form descriptors for use in building up skolems (much like vocabs (by convention only) typically provide 'vann:preferredPrefix' and 'vann:namespaceIri', or 'shacl:declare' predicates).

## So how to handle the very common beginner issue of devs NOT wanting to define their own vocabs or even just IRIs, for things like their Host Components or their Entrypoints?

In this common case, we can generate dynamic terms in a LIT dynamic 3rd-party vocab. These terms will have their namespace IRIs as a variant of that LIT vocab namespace, but since we use 'Constant Strings' for the values of Entrypoints, those values can reference any other domain and path structure we like.

Note: We still strongly recommend that developers make the effort to create their own static, locally hosted, and published vocabs for these terms, once they've gotten to understand the basics of RDF and the LIT. But we fully appreciate the need to provide stepping stones, and so supporting simple strings too can be extremely helpful in getting them there.

## How 'IRI Generation Base' values are constructed in LIT Contexts

The LIT convention is:

- Use the 'as string constant' value of the 'Host Component Entrypoint' LitVocabTerm as the base.
- Append the local name of the 'Host Component' LitVocabTerm's IRI.
- Append the LIT skolem 'well-known' suffix.

The reason for using the Host Component local name is to provide a degree of separation for having multiple hosting components collocated (e.g., multiple sub-systems or modules within a single process) that are all served from a single Web entrypoint. It seems helpful to identify which of those modules/sub-systems are handling requests or creating identifiers, rather than all of them sharing a single base entrypoint URL.

When providing a string Host Component (which we don't recommend at all, but support for initial developer convenience), we create and register a new 'Host Component' vocab term (i.e., a term with an 'RDF:type' of 'LIT:HostComponent') in the LIT's dynamic vocabulary. This LIT dynamic vocab is automatically scanned for Host Component (and Host Component Entrypoint) terms when attempting to CURIE IRIs found in datasets (i.e., for displaying those IRIs with more human-readable prefixes, which is especially helpful with skolems, due to their inherently long and unwieldy structure).

## Dealing with skolems

Skolems inherently have a long and unwieldy structure, which makes them difficult for awkward for human to read. Therefore the LIT applies some simple conventions to ease this unwieldy-ness.

1. Firstly, we make every effort to always provide prefixes for skolem IRIs.
2. Secondly, we apply a simple shortening convention for the UUID component of UUID-based skolems (e.g., the skolem UUID '067d0986_731e_4b7a_a486_9cabdd29e66d' would be displayed as '?06...e66d?' ).
3. Thirdly, we allow (and encourage) the use of simple English labels whenever creating new entities with skolem'ed identifiers (e.g., the Subjects of new instances of collections and their members, or any new skolem'ed Subject IRI generally). Correspondingly, our LIT rendering functions can then look for those labels at runtime, and render them alongside the (potentially) shortened IRI for improved human readability. 

## Relationship between 'Host Component', 'Host Component Entrypoint', and 'IRI Generation Base'

A very important concept in the LIT is the idea of transparency, or visibility into what is going on at any point in time in any part of any system or sub-system (this is a major reason why we support the use of skolems, and discourage the use of Blank Nodes). But we also wish to strongly encourage the notion that any identifier can be (potentially) always directly resolveable at runtime (and resolving can always return helpful and meaningful information, not just in HTML, but also in the standard RDF serializations too).

Therefore we generally wish all our identifiers (including all our generated skolems) to be resolveable from Host Component Entrypoints that are live-and-running during system operation, meaning that potentially we should be able to resolve any-and-all instances of any dataset ever created by any LIT-aware system.

This approach also means we can easily store any LIT dataset in any quadstore while being sure there will be no name-clashes across datasets - which also (somewhat conveniently!) makes it's very easy to resolve any dataset over time (i.e., just lookup it's IRI in that quadstore).

### Multiple entrypoints...

Consider a Host Component being a single Node.js server, it could have:

- Multiple entrypoints (e.g., for testing, production, premium customers, etc.).
- A single 'base' entrypoint, but hosting multiple internal components, each with their own local path 'off' that 'base' entrypoint URL.

Or that single Node.js server might host multiple Host Components from a single entrypoint.

        lit:hostComponent "test://myOrg.com/vocabs/apps/DoEveythingApp"
        lit:hostComponentEntrypoint "test://myOrg.com/apps/DoEveythingApp/api/PROD"
        lit:iriGenerationBase "test://myOrg.com/apps/DoEveythingApp"

But a single instance of LIT Dataset can only ever stipulate ONE Host Component, and ZERO OR ONE Host Component Entrypoints.
If there is a Host Component Entrypoint, then the dataset instance IRI MUST 'start with' that Host Component Entrypoint URL.

---

Both Host Components and Host Component Entrypoints are Named Individuals (the first a Named Node, the second a String)!!

---

So I don't think appending a Host Component local name to an entrypoint IRI **EVER** MAKES ANY SENSE - just use a different Entrypoint instance instead!

Instead, we define multiple entrypoint vocab terms, each of which can define it's own metadata (for the port number, rules/conditions/policies for invoking (e.g., annoymous, or basic creds required, or high-assurance cred needed, or VC needed, etc.) stipulated as part of any individual invocation's overall Context).
Remember, string-based Host Components or Entrypoints are just a convenience feature added to LIT Contexts for quick-and-dirty, learning-phase use-cases.

---

## Principles of the LIT

- All LIT code should run equally easily in both Node.js (i.e., server side, via both local '../lib/src/' imports and registered '@pmcb55/lib' imports) and browsers (via "script type='importMap'", via both local '../lib/src' imports and CDN imports).

- Every environment (e.g., dev, prod, stubbed, etc.) should be able to run without an internet connection (including full test suites, all to 100% branch coverage).

- Every environment (e.g., dev, prod, stubbed, etc.) should be able to run without a quadstore, or just single quadstore repository, or with multiple repositories.

- All IRI's should be clickable and resolvable to HTML or various RDF serializations, even when running locally (using rendered IRI rewriting), including all LIT vocab terms and generated skolems.

- All IRI's should render with prefixes (with custom vocabs being easy to add at a root context and propagating throughout an entire system or application).

- We try to avoid Blank Nodes (while still supporting them of course), using generated skolems instead. But genuinely globally unique skolem IRIs (e.g., using UUIDs) are very hard for humans to read, so offer options to shorten. But they are also very hard to debug, as they are inherently non-repeatable (e.g., running the same skolem-generating code twice with guarantee different skolem IRIs), and non-monotonic (i.e., there is no time-based ordering to them) - so also support generating deterministic, order-showing, and repeatable skolem IRIs (e.g., where two test runs will generate exactly the same soklem IRI's throughout, greatly easing comparison between runs). These skolem IRIs must remain locally unique enough for an entire application's test suite to run without name clashes, including integration test runs across multiple distinctly running processes.

The LIT is deliberately opinionated (taking it's inspiration from the huge
success of Prettier!). Being opinionated means new-comers to RDF have far
fewer decisions to make, and therefore are faced with far fewer concepts to
understand to get basic things working.

But critically, the LIT's opinions are based on extensive Enterprise
experience with real-world RDF deployments. Therefore it's opinions
unapologetically lean towards being Enterprise-ready from the get-go. It does
NOT over-simplify (i.e., "Everything should be made as simple as possible,
**_ but not simpler _**").

To give a clearer idea for those already familiar with RDF, below are a
number of the nuances and complexities of RDF that the LIT specifically aims
to make easier and more intuitive for everyone:

- Blank Nodes (we fully support them, but discourage their use as much as
  possible, favoring skolem IRIs instead).

- Lists (we recommend (and implement) Gist's Ordered Collections).

- The difference between strings with and without locales (our methods are
  explicitly named to very clearly differentiate).

- RDF always allowing 0, 1, or many values for any
  Subject/Predicate/Object/NamedGraph combination (we provide explicitly named
  methods).

- Dealing with the Default Graph (we fully support using it, but encourage
  always using explicitly named graph IRIs).

- How to represent dataset metadata (such as focus values, whether getter
  methods expect optional or mandatory values, behavioural preferences (e.g.,
  whether or not to attempt to CURIE IRIs), references to (or copies of)
  contexts, etc.)
  (Internally we separate application data Quads from metadata Quads, storing
  each in their own DatasetCore instances).

- Namespace IRIs use a trailing slash ('/') instead of the fragment identifier
  (i.e., the hash '#'). Using hash _can_ simplify things, but the LIT
  (opinionated towards Enterprise use) deems it too restrictive, and
  semantically 'incorrect' (i.e., "But I didn't ask for all terms from this
  vocab, I just asked for a specific one!").

## Structural architecture of the LIT

The LIT is structured very deliberately into distinct layers, starting from
the very lowest level of the already standard RDF/JS interfaces.

In effect, the primary purpose of the LIT is simply to make working with the
excellent RDF/JS interfaces _very much easier_ for developers.

The LIT then layers upon that ease-of-use starting point to support higher
and higher level concepts such as Contexts, Host Components (and their
potential Entrypoints), Logging, Error Handling, and Quadstores.

Ultimately the LIT is intended to help address some of the most well-known and
long-standing software development problems, such as the lack of
interoperability, extensibility, portability, and visibility.

And it does this by implementing fully context-aware logging, error handling,
monitoring, tracing, and auditing support - all built entirely on the pure W3C
standards of RDF and the Web.

### RDF/JS

The RDF/JS interfaces have formed the bedrock for all
JavaScript/TypeScript-based RDF development for years now, and so the LIT is
no different in being founded entirely on the excellent RDF/JS interfaces.

However, the RDF/JS interfaces are (very deliberately) very low-level
interfaces. They require deeply intimate knowledge, understanding, and
experience with RDF to be used directly by developers (which we believe is a
major reason for the long-standing reluctance of developers more generally to
adopt RDF more broadly).

Fundamentally, the LIT bridges this long-standing gap between the power of RDF
and the general developer.

### Vocabularies

Architecturally, the 'structural' foundation of the LIT (above the true
bedrock of the RDF/JS interfaces!) are vocabularies (or vocabs).

As with _literally_ any form of communication, human or machine, having a
shared vocab of terms is absolutely fundamental. This basic fact is perhaps
the strongest argument there is for the use of RDF in any use-case, as RDF
allows us express vocabs (and the individual terms they define) with as
much descriptive and helpful information as we like. This information (as with
any human language dictionary, for example) typically takes the form of
short-form labels, longer-form comments and definitions, 'see also'
references, etc., and RDF naturally supports expressing all that information
in multiple human languages.

This vocab and vocab term foundation is expressed in the LIT via the very
easy-to-use and understand LitVocab and LitVocabTerm interfaces, which provide
programmatic access to the vocab information (e.g., the vocab's namespace IRI,
it's preferred prefix, versioning information, etc.) and each individual vocab
term's information (i.e., it's globally unique identifier (i.e., it's IRI),
along with any descriptive labels, comments, and definitions, in potentially
multiple human languages).

### The LIT Dataset

Above vocabs, the next layer of the LIT is the LIT Dataset...



## LIT Vocab conventions

- Our vocabs use trailing slashes (instead of hashes) for their namespace
  IRIs (for lots of reasons, and with associated consequences (e.g., need for
  terms to include 'rdfs:isDefinedBy', need for Widoco update to generate
  'a-webpage-per-term', resolvable namespace IRIs, etc.)).

- We don't adopt the property naming convention of 'hasXXX' or 'isXXX'. We
  find it's just noise and adds no real value (beyond slightly better
  human-readability for newcomers to RDF perhaps), especially when all
  properties have the same (or similar) prefix.
  This also avoids the common situation where a property name doesn't read
  well with a 'has' or 'is' prefix, leading to exceptions (whereas exceptions
  to any naming convention are generally 'bad').

- Named Individuals adopt the gist naming convention of
  '\_ClassOfThing_instance_of_thing'.
- We try to avoid plurals in the names of things generally (e.g., vocabs,
  vocab terms, classes, interfaces, variables, parameters, etc.).

# LIT stand-out innovative features

- Very layered approach (see 'nx graph') - i.e., a vocab-term-only library, a purely functional utility-only library, a full class-based dataset library, and an N3 implementation library.

- Entirely based on RDF/JS, but only relies on the types and the 6-method DatasetCore interface (i.e., not even the far more sophisticated (and complex) RDF/JS Dataset interface).

- Completely RDF/JS implementation independent (i.e., all purely Factory-interface-based, but we provide an N3-based library as reference).

- Supports the concept of a 'Host Component' to uniquely identify 'the currently running code', and optionally a Host Component Entrypoint to provide live, real-time, direct Web access to each-and-every dataset instance (and each of their contained Named Graphs, and Subjects).

- A single instance of a LIT Dataset can actually wrap a stack of DatasetCore instances (e.g., for the application's data (of course!), but also for metadata (the only required internal dataset), SHACL shapes, an internal audit dataset to record all actions, etc.).

- Therefore, a single LITDataset instance can provide complete RDF support, with full context/metadata awareness, full validation, a complete audit trail of changes, complete application-specific data management, with comprehensive skolem support (to ensure every entity and action, and event can always be uniquely identifiable and resolvable).

- Uses the notion of 'current focuses', for the current Dataset, the current Named Graph, and the current Subject (allowing super-simple getters and setters).

- Uses the internal metadata to support the notion of 'mandatory' or 'optional' getters. Using mandatory getters can simplify developer code by throwing descriptive exceptions (via the integrated error handling, that supports multi-lingual messages based on vocab terms!).

- Full support for gist-based Collections (instead of clunky, unintuitive native RDF lists (see Manu Sporny's blog article!)).

- Uses the internal metadata to support preferences (e.g., the preferred human languages as an ordered list (using 'gist:OrderedCollection')).

- Supports context/metadata propagation, where 'child' datasets can very easily be created from 'parent' datasets and all the metadata from the parent will automatically propagate to it's children. This feature is critical in provided deep visibility and monitoring into how any system or sub-system processes requests along pipelines of microservices, including across process, system, and even Enterprise boundaries.

- Comprehensive prefix support in dataset descriptions and serializations - i.e., only including a prefix declaration if a dataset contains a quad actually using a term from that namespace (as opposed to the typical case of always including a long list of 'common' prefixes, whether any quads in the dataset actually use any of them or not).

- Extensive skolem support to make avoiding Blank Nodes easier (i.e., the LIT will always attempt to generate prefixes for them, and apply a simple GUID-shortening transformation when describing them).

- Automatically scanning for preferred labels for Named Graphs and Subjects in dataset descriptions, since IRIs are unwieldy for human (and especially so for lengthy skolem IRIs).

- Provides tight integration with logging and error handling (providing multi-lingual and parameterized message support directly from vocab terms).

- Logging library agnostic (with Winston and console.log as references).

- Provides simple quadstore integration (via a simple, configurable SPARQL Update entrypoint (with GraphDB as a reference)), allowing for immediate visualization and data persistence.

- Provides hugely simplified descriptions of datasets (as well as the standard RDF serializations of course, but those can become extremely verbose and unwieldy, even in human-friendly TriG or Turtle). These descriptions can be fully controlled via dataset preferences, and include improved readability features such as:
- A dataset summary (e.g., time dataset was created, parent dataset may have been created from, how many internal datasets there are, with how many preferences, etc.).
- Describing the dataset's metadata.
- Can collapse collections into just the values of their members.
- Can collapse local Subject references.
- Can show or remove the set of used prefixes.
- A number of layered sorting conventions (e.g., 'rdf:type' values are shown first, then predicates are alphabetically ordered, collection members are ordered by sequence number (or 'gist:precedesDirectly' if no sequence number), etc.).

- Propagating a Dataset's context when creating a child instance:
  - When parsing a string into a new Dataset instance, where should that new instance get it's metadata (i.e., it's 'Hop Count', it's 'Host Component (and Entrypoint)', it's preferences, etc.)?
    - We need a simple way to create such an instance as an exact-copy of the parsed string (so no metadata, etc.), but isn't that already handled by the preference for all RDF/JS methods to act on all datasets or not???

  - We could define a preference to not create ANY Quads at all...
  - ...and a separate preference propagate a parent's Context (bumping HopCount, adding to 'Provenance' Collection (with another preference to state if that PROV-O metadata should be bundled as Metadata, or in separate internal Dataset instance!))





## Update dependencies (like n3!)

```
npx nx migrate latest
```

## Test all

Run all tests across all projects, silencing 'console.log()' output with
'--silent', and getting code coverage reports for each project with
'--output-style=stream'.

```
npx nx run-many --all --target=test --output-style=stream -- --silent --slowTestThreshold=30
```

## Test just LIT Core

Note: We use '--bail' to exit on the first error, as our tests can output a
lot of console output that can overflow the IDE terminal console history
size).

```
npx nx test @pmcb55/lit-vocab-util --bail

npx nx test @pmcb55/lit-datasetcore-util --bail

npx nx test @pmcb55/lit-dataset --bail

npx nx test @pmcb55/lit-dataset-n3 --bail
```

## Run our Demo Node.js server (serves simple HTML app, with ENV-defined language)

```
LANG="en, es, fr" DEMO_NODE_SERVER_ENV="Dev" npx nx serve @pmcb55/lit-node-demo-server

LANG="en, es, fr" DEMO_NODE_SERVER_ENV="Dev" QUADSTORE_REPO="http://localhost:7200/repositories/LIT_Demo" QUADSTORE_UPDATE="/statements" npx nx serve @pmcb55/lit-node-demo-server

npx nx serve @pmcb55/lit-react-demo-app-health
```





## Build our local vocab constants...

To install the Artifact Generator locally:

```bash
npm install -g @inrupt/artifact-generator
```

Run locally (note: add '--force' if we really wish to re-generate everything):

```bash
artifact-generator generate --vocabListFile ./libs/lit-shared-asset/asset/rdf/vocab/lit-core/vocab-lit-core.yml --outputDirectory ./libs/vocab-lit-core --localCopyAsTurtleDirectory ./tmp/LOCAL_VOCABS_AS_TURTLE

```

...or if you have it installed locally...

```bash
node ../../../Tools/artifact-generator/dist/index.js generate --vocabListFile ./libs/lit-shared-asset/asset/rdf/vocab/lit-core/vocab-lit-core.yml --outputDirectory ./libs/vocab-lit-core/src/lib --localCopyAsTurtleDirectory ./tmp/LOCAL_VOCABS_AS_TURTLE --force
```

## LIT Common vocab generation

```bash
node ../../../Tools/artifact-generator/dist/index.js generate --vocabListFile ./libs/lit-shared-asset/asset/rdf/vocab/lit-common/vocab-lit-common.yml --outputDirectory ./libs/vocab-lit-common/src/lib --localCopyAsTurtleDirectory ./tmp/LOCAL_VOCABS_AS_TURTLE --force
```

## LIT Demo vocab generation

```bash
node ../../../Tools/artifact-generator/dist/index.js generate --vocabListFile ./libs/lit-shared-asset/asset/rdf/vocab/lit-demo/vocab-lit-demo.yml --outputDirectory ./libs/vocab-lit-demo/src/lib --localCopyAsTurtleDirectory ./tmp/LOCAL_VOCABS_AS_TURTLE --force
```

## Node.js Demo Application

```bash
node ../../../Tools/artifact-generator/dist/index.js generate --vocabListFile ./apps/node/lit-node-demo-server/src/assets/vocab-lit-node-demo.yml --outputDirectory ./apps/node/lit-node-demo-server/src/assets --localCopyAsTurtleDirectory ./tmp/LOCAL_VOCABS_AS_TURTLE
```

## Circular Dependency detection

Cycles, or cyclic, or circular dependencies should be avoided, as they can
lead to very hard to debug problems, and can also indicate an opportunity to
improve an overall design.

Need to look into this properly, but it should be something like this:

```bash
npx madge --circular --warning --extensions ts ./
```

But this can produce a list of 'skipped' files, so if interested look at the
file: './madge-debug.cjs' for a debugging script written by Claude Code that
attempts to investigate those 'skipped' files.

## Licensing

We use the tool [skywalking-eyes](https://github.com/apache/skywalking-eyes) to automatically
add and check license headers on all source code files.

The npm scripts run skywalking-eyes via Docker, which works on Mac, Linux, and Windows.
Install Docker Desktop from [https://www.docker.com/products/docker-desktop](https://www.docker.com/products/docker-desktop),
or follow the [Docker Engine install guide](https://docs.docker.com/engine/install/) for Linux.
No other prerequisites are needed.

License header configuration is in [.licenserc.yaml](.licenserc.yaml).

#### To check all source code for license headers:

```bash
npm run license-header:check
```

#### To add license headers for source code:

```bash
npm run license-header:add
```


## Local Verdaccio registry

Verdaccio is a lightweight private npm registry. Running it locally lets you
publish LIT libraries and consume them in other local projects without touching
the public npm registry.

The scripts use [pm2](https://pm2.keymetrics.io/) as the process manager, which
works on macOS, Linux, and Windows and handles OS-specific auto-start
(launchd, systemd, or Task Scheduler) automatically.

### First-time setup

Run the setup script from the project root:

```sh
./verdaccio-setup.sh
```

This will:
1. Install Verdaccio globally via npm (if not already installed).
2. Install pm2 globally via npm (if not already installed).
3. Start Verdaccio via pm2.
4. Configure pm2 to auto-start Verdaccio on login/boot.

On Linux, pm2 may print a `sudo` command that you need to run once to register
the startup service — the script will display it clearly if so.

> **Using nvm?** Both Verdaccio and pm2 are installed into the _currently active_
> Node version's global bin. If you later switch Node versions (e.g. `nvm use`),
> run `npm install -g verdaccio pm2` again under the new version to restore the
> commands.

Verdaccio runs on **http://localhost:4873** and proxies anything it doesn't
have locally through to the public npm registry, so all other dependencies
continue to resolve normally.

Re-running the script is safe — each step is skipped if already done.

### Publishing LIT libraries

To publish a new version to the local registry, follow the standard release
workflow — see [Publishing all LIT libraries](#publishing-all-lit-libraries-to-local-and-remote-verdaccio-registries)
for details.

### Consuming LIT libraries in another project

Add a `.npmrc` file (or append to an existing one) in the consuming project:

```
@pmcb55:registry=http://localhost:4873
```

Then install as normal:

```sh
npm install @pmcb55/lit-vocab-util
```

### Managing the service

```sh
# Check status
pm2 status verdaccio

# Stop
pm2 stop verdaccio

# Start
pm2 start verdaccio

# View logs
pm2 logs verdaccio
```

Verdaccio's configuration file lives at `~/.config/verdaccio/config.yaml`.

### Removing the Verdaccio setup

To stop and remove the service (leaves Verdaccio and pm2 installed):

```sh
./verdaccio-teardown.sh
```

To also uninstall Verdaccio globally:

```sh
./verdaccio-teardown.sh --uninstall
```

To uninstall Verdaccio and pm2:

```sh
./verdaccio-teardown.sh --uninstall --remove-pm2
```

> **Note:** None of these touch Verdaccio's config
> (`~/.config/verdaccio/config.yaml`) or its cached package storage. Remove
> those manually if you no longer need them.

---

## The LIT conventions

The LIT codifies (in TypeScript) the following conventions:

- Uses code generation to provide intuitive vocabulary usage, including full programmatic access to all the metadata associated with every vocabulary term (and not just each term's IRI).
- Encourages gist as the foundational vocabulary (instead of having to decide between (or cherry-pick from) FOAF, Schema.org, BFO/CCO, UFO, DCTERMS, etc.).
- Encourages DPV for modelling personal data (to support regulatory requirements from the beginning).
- Enforces the explicit distinction between language strings vs no-language strings.
- Avoids Blank Nodes (instead using skolems, and providing lots of skolem support).
- Implements 'gist:OrderedCollection' (instead of native RDF lists).
- Provides very easy-to-use support for human-language preferences (by providing a 'gist:OrderedCollection' of languages in each dataset's metadata).
- Provides easy integration with logging and error handling (and encouraging vocab terms to identify application, logging, and error messages).
- Encourages context/metadata propagation (by easily creating 'child' datasets from any 'parent' dataset).
