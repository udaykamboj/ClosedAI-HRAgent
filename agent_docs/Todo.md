## **1\. Start with the existing Skills implementation**

The **very first priority is the existing Skills system**.

Do not implement a new Skills system.

Do not implement a new Skills loader.

Do not create a new Skills architecture.

The Skills implementation was inherited from OpenHands and is already supposed to exist. The only expected missing piece is the **Skills library itself**.

First, inspect the repository and determine:

* where the existing Skills implementation lives  
* how it discovers Skills  
* how it loads Skills  
* where it expects the Skills library to exist  
* how Skills are passed into the agent  
* how the agent runtime accesses Skills  
* whether any imports or registrations were broken when the OpenHands directory structure was reorganized

If the existing Skills implementation is disconnected from the runtime, **fix the existing plumbing rather than replacing it**.

Once the existing implementation is confirmed, create the expected Skills library location if it does not already exist and populate it with a few simple dummy `.md` Skills.

The dummy Skills are only for testing the plumbing.

---

## **2\. Prove the Skills pipeline works end-to-end**

Do not consider the Skills implementation complete because the Skill loader works in isolation.

Test the complete pipeline:

**Skill file → Skill discovery → Skill loading → Agent runtime → Agent → Chat**

Test it at multiple levels.

The backend should be tested directly.

The runtime should be tested directly.

An actual agent execution should be tested.

Most importantly, the **real chat UI must be tested**.

The objective is to prove that when a user interacts with the actual agent through the UI, the agent can actually discover and use one of the dummy Skills.

If a test passes at the backend level but fails through the UI, the implementation is **not complete**.

Pay particular attention to imports, initialization, registration, runtime wiring, and anything affected by the previous OpenHands directory restructuring.

---

## **3\. Verify the MCP → Agent Runtime plumbing**

After the Skills pipeline is verified, inspect the existing MCP implementation.

Do not assume the MCP implementation itself is broken.

We have already encountered a situation where:

* the MCP server worked when tested independently  
* the MCP marketplace worked  
* but the actual agentic chat could not use the MCP

Therefore, verify the entire MCP path:

**MCP Marketplace → MCP installation/configuration → MCP connection → Agent Runtime → Tool Discovery → Agent → Chat UI**

Run the MCP independently, through the backend/runtime, through an actual agent execution, and finally through the actual chat UI.

The goal is specifically to ensure that an MCP that works independently is also actually available to the agent during a real conversation.

If the MCP is already implemented but disconnected from the runtime, fix the connection.

**Do not rebuild the MCP.**

---

## **4\. Add Azure AI Search through the existing MCP Marketplace**

Once the existing MCP plumbing is verified, find an existing MCP implementation for **Azure AI Search**.

Do not build one ourselves.

Search reputable MCP marketplaces, GitHub, Microsoft/Azure repositories, and other trustworthy sources.

Prefer an official or highly maintained implementation over an arbitrary third-party repository.

Evaluate the available implementations and select the strongest one for our use case.

Then integrate it **through our existing MCP marketplace architecture**.

Do not create a separate integration system.

Do not hardcode the MCP into the agent.

The MCP should follow the existing marketplace → installation → configuration → runtime connection architecture.

After integrating it, test it through the **actual agentic chat**, not just by running the MCP server independently.

---

## **5\. Add Cosmos DB through the existing MCP Marketplace**

Do the same for **Cosmos DB**.

Find an existing, trustworthy MCP implementation.

Prefer Microsoft/Azure or another highly reputable implementation.

Do not create our own Cosmos MCP.

Determine what capabilities the selected MCP actually provides and how they fit into the HR agent's data requirements.

The agent ultimately needs to retrieve employee/HR information and potentially documents required to perform workflows.

Do not make assumptions about the database architecture before inspecting the existing project and data model.

If documents are stored separately from structured Cosmos data, preserve that distinction.

---

## **6\. Determine the correct document retrieval architecture**

We need the agent to be able to retrieve documents and information required to perform HR workflows.

For example, an onboarding workflow may require:

* employee information  
* HR policies  
* onboarding documents  
* forms  
* templates  
* employment documentation

Investigate the existing data architecture and determine whether the appropriate retrieval mechanism is:

* direct database retrieval  
* Azure AI Search  
* semantic search  
* vector search  
* hybrid search  
* RAG  
* keyword search  
* metadata filtering  
* some combination of these

**Do not implement RAG just because it is commonly used.**

Choose the simplest architecture that reliably satisfies the actual requirement.

The important requirement is that the agent can reliably find the information and documents it needs.

---

## **7\. Find an existing document-editing MCP**

This is another major priority.

Find an existing, trustworthy MCP implementation capable of working with documents, particularly:

* PDF  
* DOCX/Word  
* forms/templates

Do not implement this MCP ourselves.

The most important requirement is **document preservation**.

We do not want a system that takes:

**PDF → converts to Word → edits → converts back to PDF**

if doing so damages the original document.

The preferred implementation should be capable of modifying the original document directly, filling existing PDF form fields where possible, or modifying only the required portions while preserving the existing document.

For Word documents, it should similarly modify only the required portions while preserving the existing formatting and structure.

Evaluate candidate implementations specifically for:

* PDF support  
* PDF form filling  
* DOCX support  
* preserving formatting  
* preserving layout  
* preserving tables  
* preserving headers/footers  
* avoiding unnecessary document conversion  
* reliability  
* maintenance  
* licensing  
* security  
* MCP compatibility

Select an existing implementation rather than building one.

---

## **8\. Test the document MCP with real documents**

Do not consider the document MCP working simply because the MCP starts.

Use representative test documents.

Test things such as:

* filling a PDF form  
* inserting an employee name  
* inserting an employee ID  
* inserting dates  
* filling a DOCX template  
* preserving formatting  
* preserving tables  
* preserving multi-page layouts

Compare the output against the original.

The requirement is not simply that the correct text exists.

The requirement is that the **document remains intact**.

---

## **9\. Everything must work through the actual agent**

For every capability, the final test needs to be:

**User → Chat UI → Agent → Skill → MCP → External System → MCP → Agent → UI**

Do not stop at:

**MCP → MCP server**

or:

**Backend → MCP**

Those are useful lower-level tests, but they do not prove the actual product works.

The previous MCP issue demonstrated exactly why this matters.

---

## **10\. Do not start implementing the HR automation library yet**

Do not immediately build all of the onboarding, payroll, benefits, leave, compliance, etc. Skills.

First establish that:

* the existing Skills system works  
* the Skills library loads  
* the runtime can use Skills  
* the chat UI can use Skills  
* MCPs connect to the runtime  
* MCP tools are available to the agent  
* Azure AI Search works  
* Cosmos DB works  
* document manipulation works

Once that foundation is proven end-to-end, the HR Skills library can be populated with the actual HR workflows.

The existing architecture should remain unchanged throughout this process.

**Repair existing plumbing. Add missing library contents. Add external MCP capabilities through the marketplace. Do not replace the architecture.**

