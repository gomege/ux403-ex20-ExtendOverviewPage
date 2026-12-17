# UX403 Exercise 20: Extend an Overview Page with a Custom Filter and a Custom Card

## Objective

An **Overview Page** about sales gets two extensions:

- a **custom filter** *Custom Product Category* in the filter bar: a select with *All*, *Category 1* (products HT-1000, HT-1001) and *Category 2* (HT-1002, HT-1003)
- a **custom card** *Recent Products sold*: a growing list of products with their category, next to the table card *Recent Sales*

Both cards follow the custom filter.

In the course, this exercise creates a new app on the Ex15 service `ZCDS_UX403_OVP_##_CDS`. Here the backend is an **independent copy** of the final Ex15 view under new names. Ex15 stays unchanged.

**State of this repository: exercise finished (17.12.2026).** Backend, app, table card, custom filter and custom card are deployed as BSP `ZUX403_OVPX` and tested in the sandbox. See [Status](#status).

---

## Relation to the other UX403 repositories

- Exercises 05 to 13: `fiorielements-sadl`. Exercise 14: `ux403-ex14-object-page-chart`.
- Exercise 15: `ux403-ex15-overview-page` (Overview Page with table and stack card). **The backend here is a copy of its final state.**
- Exercises 16 to 19: `ux403-ex16-ContentArea`, `ux403-ex17-FilterArea`, `ux403-ex18-TitleArea`, `ux403-ex19-ExtendListReport`.
- From Exercise 14 on, **each exercise has its own repository**, with its own ABAP package and its own app.

This repository is **independent**: no shared Git history, no submodule, no shared ABAP package. Useful conventions were **copied** (see [Conventions carried over](#conventions-carried-over)).

---

## System landscape

```text
 Office network                                      Other computers
 ┌──────────────────────────────────────┐   ┌──────────────────────────────┐
 │ ADT: CDS view, metadata extension    │   │ VS Code + Claude Code        │
 │ /IWFND/MAINT_SERVICE                 │   │ fiorielements-FE/            │
 │ VS Code: Fiori generator, live       │   │ mock data only               │
 │ preview, deploy ── company sandbox   │   │                              │
 │ abapGit (in the sandbox) ─┐          │   │                              │
 └───────────────────────────┼──────────┘   └──────────────┬───────────────┘
                             ▼                             │ git push/pull
                ┌──────────────────── GitHub ──────────────▼──┐
                │  src/ (abapGit)          fiorielements-FE/  │
                └─────────────────────────────────────────────┘
```

- **The company sandbox is the source of truth for `src/`.** Objects are serialized by abapGit. Never edit `src/` by hand, with one exception from Ex18: the first version of the view and the metadata extension is written into `src/` and pulled into the sandbox (see [Route](#route-from-ex18)).
- **Git is the source of truth for everything else** (`README.md`, `.abapgit.xml`, `fiorielements-FE/`).
- A computer **in the office network** reaches the sandbox directly: the app is generated, previewed live and deployed there. Other computers run the app with **mock data** only.
- IDES is not used for this exercise.

---

## Names

`##` from the course is replaced by `00`. The suffix `OVPX` (OVP extension) keeps the objects apart from Ex15 (`OVP`). All names confirmed by the user on 17.12.2026.

| Item | Name | Note |
|---|---|---|
| ABAP package | `ZCODE_GIT_UX403_EX20_OVPX` | linked to this repository with abapGit |
| CDS view | `ZCDS_UX403_OVPX_00` | SQL view `ZCDSUX403OVPX00`, `@OData.publish: true` |
| Metadata extension | `ZCDS_UX403_OVPX_00_UI` | all `@UI.*` annotations |
| OData service | `ZCDS_UX403_OVPX_00_CDS` | generated on activation |
| Entity type (filter entity) | `ZCDS_UX403_OVPX_00Type` | generated |
| Fiori Elements app | folder `fiorielements-FE/`, app ID `ztrainovpx.salesoverviewext` | confirmed 17.12.2026, fixed after generation |
| Deployment | BSP `ZUX403_OVPX`, package `$ZCODE_UX403_UI` | local package, never the abapGit package |

---

## Before Scaffolding

### In the company sandbox (office network)

Confirmed by the user on 17.12.2026.

- [x] **Ex15 works** (the view pattern on `SEPM_I_SalesOrderItem` with value helps is then known to work).
- [x] **Names are free.** No `ZCDS_UX403_OVPX_00`, SQL view `ZCDSUX403OVPX00` or `ZCDS_UX403_OVPX_00_UI` exists yet; the package `ZCODE_GIT_UX403_EX20_OVPX` was created for this exercise (abapGit commits of 17.12.2026).
- [x] **Gateway system alias** for the service registration (same as for Ex15).
- [x] **SAPUI5 version** of the sandbox: 1.136.23 (unchanged since Ex18).
- [x] **Local package `$ZCODE_UX403_UI`** exists.

### On the working computer

- [x] Repository cloned, local Claude Code files in place, claude-git-guard installed.
- [x] Node.js 22.13 or newer (22.17.0); Fiori MCP and UI5 MCP servers registered for this folder (local scope is per folder).

---

## Pieces Needed

| Layer | Piece | Where |
|---|---|---|
| Backend | CDS view on `SEPM_I_SalesOrderItem` (final Ex15 state, new names) | sandbox → `src/` |
| Backend | Metadata extension (final Ex15 state) | sandbox → `src/` |
| Backend | OData service `ZCDS_UX403_OVPX_00_CDS`, registered as **local object** | sandbox only (not in Git) |
| Front end | Fiori Elements V2 Overview Page with table card `card00` | `fiorielements-FE/` |
| Front end | Custom filter: fragment `CustomFilter.fragment.xml`, controller extension `OverViewPageExt.controller.js`, manifest extension | `fiorielements-FE/webapp/ext/` |
| Front end | Custom card `card01`: `Component.js`, `CustomCard.controller.js`, `CustomCardContent.fragment.xml`, `CustomCardHeader.fragment.xml` | `fiorielements-FE/webapp/ext/customCard/` |

---

## Training Deviation

| Official exercise | This repository |
|---|---|
| New app on the Ex15 service `ZCDS_UX403_OVP_##_CDS` | Own copy of the final Ex15 view and metadata extension (`ZCDS_UX403_OVPX_00`), own package and service |
| Course system, SAP BTP trial and SAP Business Application Studio | Company sandbox; SAP Fiori tools in VS Code, connected directly (no destination) |
| Controller code with globals where the guide generates them | Module imports (`sap/ui/model/Filter`, `sap/ui/model/FilterOperator`), UI5 linter clean |
| Module name `ovpext.student##` | App ID `ztrainovpx.salesoverviewext` |
| Guided Development in SAP Business Application Studio | `fiori-mcp` functions where they exist; otherwise hand edits checked against the SAP documentation (`search_docs`), validated with `run_manifest_validation` and `run_ui5_linter` |

---

## Route (from Ex18)

The faster route of Ex18 (*Reusable Route* in `ux403-ex18-TitleArea`), used again in Ex19 and adapted here:

1. **Backend source into `src/`** in abapGit format (`.ddls.asddls`, `.ddls.xml` with BOM, `.ddls.baseinfo`, `.ddlx.asddlxs`, `.ddlx.xml`), from the source in steps 2–3, which matches the tested Ex15 files except names and label; no service files. Commit and push.
2. **Sandbox:** abapGit **Pull**, **reactivate the view in ADT** (the pull does not generate the `@OData.publish` service), register the service in `$TMP`, abapGit push (service files come back; commit message without system names).
3. **Metadata:** `fiori-mcp` `list_sap_systems` and `download_odata_service_metadata` (with the user's OK).
4. **App:** `fiori-mcp` `generate_fiori_app_odata` (floorplan `FE_OVP`), folder renamed to `fiorielements-FE/`; check the floorplan and `sap.ovp.globalFilterEntitySet`; align config files and npm scripts with the Ex19 app; remove `webapp/test/`; no host or client in tracked files; `npm install`.
5. **Extensions:** `fiori-mcp` `list_functionality` first; otherwise hand edits checked with `search_docs`; a manifest entry and the file it names in the same step; then `run_manifest_validation` and `run_ui5_linter`.
6. **Test** live (`start-personal`), **deploy** dry run (check the target), deploy, test in the sandbox.

---

# Implementation Steps

## 1. Prepare the sandbox

1. Complete the checklist [Before Scaffolding](#before-scaffolding).
2. Create the package `ZCODE_GIT_UX403_EX20_OVPX`, of the same type as `ZCODE_GIT_UX403_EX15_OVP`. Use a neutral description.
3. In abapGit: **New Online** → URL of this repository, branch `main`, package `ZCODE_GIT_UX403_EX20_OVPX`. Do not pull yet if `src/` holds only the package.

## 2. CDS view `ZCDS_UX403_OVPX_00`

Copy of the final Ex15 view (including its currency fix); only names and label differ.

```abap
@AbapCatalog.sqlViewName: 'ZCDSUX403OVPX00'
@AbapCatalog.compiler.compareFilter: true
@AccessControl.authorizationCheck: #CHECK
@EndUserText.label: 'UX403 Overview Page Extension'
@Metadata.allowExtensions: true
@OData.publish: true

define view ZCDS_UX403_OVPX_00
  as select from SEPM_I_SalesOrderItem
{
  key _SalesOrder.SalesOrder,
  key SalesOrderItem,
      _Product.Product,

      @ObjectModel.foreignKey.association: '_ProductCategory'
      _Product.ProductCategory,

      @ObjectModel.foreignKey.association: '_ProductType'
      _Product.ProductType,

      _SalesOrder._Customer.CompanyName,
      @Semantics.amount.currencyCode: 'Currency'
      GrossAmountInTransacCurrency as GrossAmount,
      @Semantics.currencyCode: true
      TransactionCurrency          as Currency,
      _SalesOrder.CreationDateTime,
      'sap-icon://sales-order'     as SAPIconUrl,

      _Product._ProductType,
      _Product._ProductCategory
}
```

**Route (Ex18):** this source and the metadata extension (step 3) are written into `src/` in abapGit format, following the Ex15 files `zcds_ux403_ovp_00.ddls.*` and `zcds_ux403_ovp_00_ui.ddlx.*`, and pushed to `main`. In the sandbox: abapGit **Pull**. The pull activates the objects but does **not** generate the `@OData.publish` service: open the view in ADT and **reactivate** it (Ctrl+F3). This generates `ZCDS_UX403_OVPX_00_CDS`. Then Data Preview (F8).

**Checked 17.12.2026:** after renaming, steps 2–3 match the Ex15 files exactly; only `@EndUserText.label` differs. `.ddls.baseinfo` as in Ex15: `FROM` `SEPM_I_BUSINESSPARTNER`, `SEPM_I_PRODUCT`, `SEPM_I_SALESORDER`, `SEPM_I_SALESORDERITEM`; `ASSOCIATED` `SEPM_I_PRODUCTCATEGORY`, `SEPM_I_PRODUCTTYPE`; `BASE` `SEPM_I_PRODUCT` (abapGit rewrites it on the next push). The custom filter (Task 4) needs `Product`, the custom card (Task 5.2) `Product` and `ProductCategory`; the view has both.

## 3. Metadata extension `ZCDS_UX403_OVPX_00_UI`

Copy of the final Ex15 metadata extension. The field group `DETAILED` and the header info are not used by the Ex20 cards but are kept, so the service matches Ex15.

```abap
@Metadata.layer: #CORE
@UI.headerInfo: { typeName:       'Sales Order',
                  typeNamePlural: 'Sales Orders',
                  imageUrl:       'SAPIconUrl',
                  title:          { label: 'Sales Order ID',   value: 'SalesOrder' },
                  description:    { label: 'Sales Order Item', value: 'SalesOrderItem' } }
annotate view ZCDS_UX403_OVPX_00 with
{
  @UI.facet: [ { type:            #FIELDGROUP_REFERENCE,
                 targetQualifier: 'DETAILED',
                 isSummary:       true } ]
  @UI.lineItem: [ { position: 10 } ]
  SalesOrder;

  @UI.lineItem:   [ { position: 20 } ]
  @UI.fieldGroup: [ { position: 10, qualifier: 'DETAILED', label: 'Product' } ]
  Product;

  @UI.selectionField: [ { position: 10 } ]
  @UI.fieldGroup:     [ { position: 20, qualifier: 'DETAILED', label: 'Product Category' } ]
  ProductCategory;

  @UI.selectionField: [ { position: 20 } ]
  @UI.fieldGroup:     [ { position: 30, qualifier: 'DETAILED', label: 'Product Type' } ]
  ProductType;

  @UI.fieldGroup: [ { position: 40, qualifier: 'DETAILED', label: 'Company Name' } ]
  CompanyName;

  @UI.lineItem:   [ { position: 30 } ]
  @UI.fieldGroup: [ { position: 50, qualifier: 'DETAILED', label: 'Gross Amount' } ]
  GrossAmount;
}
```

Comes with the same abapGit pull as the view (step 2); check in ADT that it is active.

## 4. Register the OData service as a local object

1. `/IWFND/MAINT_SERVICE` → **Add Service** → system alias from the checklist → search `ZCDS_UX403_OVPX_00_CDS`.
2. In the package assignment, choose **Local Object** (`$TMP`). Decided 17.12.2026: `$TMP`, the repository stays **public** (as Ex17–Ex19, unlike Ex16).

## 5. Verify the service

- `$metadata` of `/sap/opu/odata/sap/ZCDS_UX403_OVPX_00_CDS/` contains the entity set `ZCDS_UX403_OVPX_00` and the value-help entity sets for product category and product type; `GrossAmount` has `sap:unit="Currency"`; `Product` and `ProductCategory` (needed by the custom filter and the custom card) are properties of `ZCDS_UX403_OVPX_00Type`.
- `ZCDS_UX403_OVPX_00_CDS_VAN` contains `UI.LineItem`, `UI.SelectionFields`, `UI.HeaderInfo`, `UI.FieldGroup#DETAILED`.
- If the old state is returned, clear the caches (`/IWFND/CACHE_CLEANUP`, `/IWBEP/CACHE_CLEANUP`).
- **With `fiori-mcp`** (Ex18, Ex19): `list_sap_systems` and `download_odata_service_metadata`, only with the user's OK. The tool downloads only `$metadata`, not the `_VAN` annotation document: check the UI annotations in the annotation file the generator downloads in step 7 (`webapp/localService/…/ZCDS_UX403_OVPX_00_CDS_VAN.xml`).
- **Result 17.12.2026:** `$metadata` downloaded with `fiori-mcp` `download_odata_service_metadata` (outside the repository). Entity sets `ZCDS_UX403_OVPX_00`, `SEPM_I_ProductCategory`, `SEPM_I_ProductType`, all read-only. `ZCDS_UX403_OVPX_00Type`: key `SalesOrder` + `SalesOrderItem`; `Product` (*Product ID*, filterable), `ProductCategory` (*Category*, `sap:value-list="standard"`), `ProductType` (value list, text from `to_ProductType`), `CompanyName`, `GrossAmount` with `sap:unit="Currency"`, `Currency` with `sap:semantics="currency-code"`, `CreationDateTime`, `SAPIconUrl`; navigation `to_ProductCategory`, `to_ProductType`. `_VAN` follows in step 7.

## 6. Push the backend with abapGit

Commit e.g. `Ex20: service registration`, push to `main`. **No system ID, client or host in the abapGit commit message** (Ex19: a message with the system ID had to be reworded and force-pushed). The DDLS/DDLX files should come back unchanged (Ex18/Ex19: no differences). New: `IWSV`, `IWMO`, `IWVB`, maybe one `SUSH` (check its content; Ex18/Ex19: `S_SERVICE` defaults only). **Not expected:** `SICF`, `IWSG`. Check the staging list before the push.

**Result 17.12.2026:** abapGit pull, view reactivated in ADT, service registered in `$TMP`, abapGit push *Service registered in backend* (no system names). DDLS/DDLX came back unchanged. New: `IWSV`, `IWMO`, `IWVB` (alias `SAP`, generic annotation provider `_VAN`) and one `SUSH` with `S_SERVICE` defaults only; no `SICF`/`IWSG`, no system ID, client or user name in any file.

## 7. Generate the Fiori Elements app (office network)

Generated with `fiori-mcp` `generate_fiori_app_odata` (as Ex18/Ex19), with the fields `download_odata_service_metadata` returns:

| Generator parameter | Value |
|---|---|
| Floorplan | `FE_OVP` (Overview Page, OData V2) |
| Service | `ZCDS_UX403_OVPX_00_CDS` |
| Filter entity | `ZCDS_UX403_OVPX_00Type` / entity set `ZCDS_UX403_OVPX_00` (**not** a value-help entity; lesson from Ex15) |
| Module / namespace | `salesoverviewext` / `ztrainovpx` (confirmed) |
| Title / description | `UX403 overview page extension` / `UX403 overview page extension.` |
| `generateLROPAnnotations` / `generateFormAnnotations` | `false` / `false` (the UI annotations come from the backend) |
| SAPUI5 version | as the sandbox (Ex19: 1.136.23) |
| Deployment / FLP config | not added |

Then rename the generated folder to `fiorielements-FE/`.

**Check right after generation:**

- `sap.app.sourceTemplate.id` in `manifest.json` ends in `:ovp` (Ex17: the generator once produced the wrong floorplan; Ex15: `@sap/generator-fiori:ovp`).
- `sap.ovp.globalFilterEntitySet` is `ZCDS_UX403_OVPX_00` and `globalFilterModel` is the main model (Ex15: the generator had been given `SEPM_I_ProductCategory` and the filter bar stayed empty).
- The **model name** the generator writes (Ex15: `mainModel`; course: `mainService`). Use it in steps 9–11.

**Align with the Ex19 app** (`ux403-ex19-ExtendListReport/fiorielements-FE`, config files and npm scripts); the OVP specifics come from the Ex15 app (`sap.ovp` block). The `fiori-mcp` generator writes a real FLP sandbox (`webapp/test/flpSandbox.html` and helper files) and the real host and client into tracked files:

- copy `package.json` scripts, `.gitignore` (with `*.personal.yaml`), `.nvmrc` (`22`), `ui5.yaml`, `ui5-local.yaml`, `ui5-mock.yaml`, `ui5-deploy.yaml` from Ex19 and change the names (app ID, BSP `ZUX403_OVPX`, service);
- npm scripts `start-personal`, `deploy`, `deploy-test`, `undeploy` with `ui5-deploy.personal.yaml`; the previews open the virtual `test/flp.html#app-preview`;
- remove `webapp/test/` (do not copy Ex15's `flpSandbox`);
- placeholders for host and client in `ui5*.yaml`; relative service URL in `.appGenInfo.json` and the app `README.md`; check `.vscode/launch.json` (ignored);
- create the untracked `ui5.personal.yaml` / `ui5-deploy.personal.yaml` with the real values;
- `npm install`, `run_manifest_validation`, `run_ui5_linter` (only `no-outdated-manifest-version` expected, accepted).

**Result 17.12.2026:** generated with `fiori-mcp` `generate_fiori_app_odata` (floorplan `FE_OVP`, name `salesoverviewext`, namespace `ztrainovpx`, main entity `ZCDS_UX403_OVPX_00`, UI5 1.136.23, both annotation generators off; the tool has no separate filter-entity parameter), folder renamed to `fiorielements-FE/`. Floorplan correct (`@sap/generator-fiori:ovp`, generator 1.20.4); model `mainModel`. **`sap.ovp.globalFilterEntitySet` was missing** (only `globalFilterModel`): added `ZCDS_UX403_OVPX_00` as in Ex15, checked against `search_docs` (*Configure Global Filter (SmartFilterBar) for OVP*: `globalFilterEntitySet` from SAPUI5 1.54, `globalFilterEntityType` deprecated). As in Ex18/Ex19 the generator wrote `webapp/test/flpSandbox.html` plus three helper files and the real host and client into `ui5*.yaml`, `.appGenInfo.json`, the app `README.md` and `webapp/test/locate-reuse-libs.js`; no `.vscode/`. Aligned: `package.json` scripts, `.gitignore`, `.nvmrc` and `ui5-deploy.yaml` from Ex19 with the new names; generated `ui5*.yaml` kept (OVP libraries `sap.ovp`, `sap.ui.rta`, `sap.ui.layout` in `ui5-local.yaml`) with the `flpSandbox` path and intent removed and placeholders for host and client; `webapp/test/` removed; relative service URL in `.appGenInfo.json` and the app `README.md`; untracked `ui5.personal.yaml` / `ui5-deploy.personal.yaml` with the real values. `ZCDS_UX403_OVPX_00_CDS_VAN.xml` contains `UI.LineItem`, `UI.SelectionFields`, `UI.HeaderInfo`, `UI.FieldGroup#DETAILED` and `UI.Facets`; local `annotation.xml` empty (alias `SAP`). `npm install`; `run_manifest_validation` valid; `run_ui5_linter` only `no-outdated-manifest-version` (accepted). Mock server check: `test/flp.html` served, `$metadata` and generated mock data returned.

**Test:** the overview page opens with the filter bar (*Product Category*, *Product Type*), no cards yet (mock and live).

## 8. Card texts in `i18n.properties`

```properties
#XTIT: Title of the table card
card00_title=Recent Sales
#XTIT: Title of the custom card
card01_title=Recent Products sold
```

**Result 17.12.2026:** both texts added to `webapp/i18n/i18n.properties` under *Texts for the cards*.

## 9. Table card `card00`

First `fiori-mcp` `list_functionality` (check what it offers for an OVP: cards, filter). If nothing fits, add the card in `manifest.json` by hand as in Ex15 (`sap.ovp` → `cards` → `card00`, template `sap.ovp.cards.table`, `annotationPath` `com.sap.vocabularies.UI.v1.LineItem`), checked against `search_docs`; then `run_manifest_validation` and `run_ui5_linter`. Course route (reference): Guided Development → *Add a table card to an overview page* (only the step that adds the card).

| Field | Value |
|---|---|
| Model | the generated main model (Ex15: `mainModel`, course: `mainService`) |
| Entity set | `ZCDS_UX403_OVPX_00` |
| Card ID | `card00` |
| Entity type | `ZCDS_UX403_OVPX_00Type` |
| Title | `{{card00_title}}` |

**Result 17.12.2026:** `list_functionality` offers for an OVP only the global `sap.ovp` settings (`globalFilterModel`, `globalFilterEntitySet`, `containerLayout`, `enableLiveFilter`, `dataLoadSettings`, …) plus the V4-only `create-controller-extension` / `add-building-block`; **no function to add cards**. Hand edit as in Ex15, checked against `search_docs` (*Table Cards — OVP Table Card Configuration*): `sap.ovp` → `cards` → `card00` with `model` `mainModel`, `template` `sap.ovp.cards.table`, `title` `{{card00_title}}`, `entitySet` `ZCDS_UX403_OVPX_00`, `annotationPath` `com.sap.vocabularies.UI.v1.LineItem` (backend `UI.LineItem` without qualifier), `addODataSelect` `false`. `run_manifest_validation` valid, `run_ui5_linter` only the accepted finding.

**Test:** *Recent Sales* shows sales order, product and gross amount.

## 10. Custom filter *Custom Product Category*

First `fiori-mcp` `list_functionality`. Its `create-controller-extension` needs OData V4 (Ex19: *sap.fe.templates is missing* on a V2 app), so expect hand edits: controller extension for `sap.ovp.app.Main` and the custom filter entry in `manifest.json`, checked against `search_docs`. **The manifest entry, the fragment and the controller come in the same step** (Ex19: a manifest entry without its file breaks the page). `get_guidelines` before the code (module imports, texts in `i18n.properties`), `get_api_reference` for APIs; then `run_manifest_validation` and `run_ui5_linter`.

Course route (reference): Guided Development → *Add a custom filter to the filter bar*:

| Step | Field | Value |
|---|---|---|
| 1 | Fragment file name prefix | `CustomFilter` |
| 1 | Custom filter key / name | `CustomProductCategory` / `Custom Product Category` |
| 1 | Control ID | `CustomProductCategory` |
| 2 | Model | the generated main model |
| 2 | Entity type / property | `ZCDS_UX403_OVPX_00Type` / `Product` |
| 2 | Custom filter property | `Product` |
| 3 | Manifest | insert the snippet |

**Manifest** (`sap.ui5` → `extends` → `extensions`):

```json
"sap.ui.controllerExtensions": {
  "sap.ovp.app.Main": {
    "controllerName": "ztrainovpx.salesoverviewext.ext.OverViewPageExt"
  }
},
"sap.ui.viewExtensions": {
  "sap.ovp.app.Main": {
    "SmartFilterBarControlConfigurationExtension|ZCDS_UX403_OVPX_00": {
      "className": "sap.ui.core.Fragment",
      "fragmentName": "ztrainovpx.salesoverviewext.ext.CustomFilter",
      "type": "XML"
    }
  }
}
```

The key after `|` is the `globalFilterEntitySet` (step 7).

**Fragment** `webapp/ext/CustomFilter.fragment.xml` (texts in `i18n.properties`: `customProductCategory`, `customProductCategoryAll`, `customProductCategory1`, `customProductCategory2`):

```xml
<core:FragmentDefinition
    xmlns="sap.m"
    xmlns:core="sap.ui.core"
    xmlns:smartfilterbar="sap.ui.comp.smartfilterbar">
    <!-- Custom filter "Custom Product Category" (course Task 4.1/4.2).
         The value is turned into a filter on Product in getCustomFilters of OverViewPageExt. -->
    <smartfilterbar:ControlConfiguration
        key="CustomProductCategory"
        label="{i18n>customProductCategory}"
        groupId="_BASIC"
        visibleInAdvancedArea="true">
        <smartfilterbar:customControl>
            <Select
                id="CustomProductCategory"
                selectedKey="All"
                change=".onCustomProductCategoryChange">
                <core:Item key="All" text="{i18n>customProductCategoryAll}"/>
                <core:Item key="Category1" text="{i18n>customProductCategory1}"/>
                <core:Item key="Category2" text="{i18n>customProductCategory2}"/>
            </Select>
        </smartfilterbar:customControl>
    </smartfilterbar:ControlConfiguration>
</core:FragmentDefinition>
```

**Controller** `webapp/ext/OverViewPageExt.controller.js`:

```js
sap.ui.define([
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator"
], function (Filter, FilterOperator) {
    "use strict";

    var CUSTOM_FILTER_ID = "CustomProductCategory";

    /**
     * Controller extension of the overview page (sap.ovp.app.Main) for the
     * custom filter "Custom Product Category" (course Task 4.3 and 4.4).
     */
    return {
        /**
         * Called by the overview page when the global filter is applied.
         * Category 1 filters the products HT-1000 and HT-1001, Category 2 the
         * products HT-1002 and HT-1003 (OR); "All" returns no filter.
         *
         * @returns {sap.ui.model.Filter|undefined} filter for the cards
         */
        getCustomFilters: function () {
            var oSelect = this.getView().byId(CUSTOM_FILTER_ID);
            var aFilters = [];

            if (!oSelect) {
                return undefined;
            }

            switch (oSelect.getSelectedKey()) {
                case "Category1":
                    aFilters.push(new Filter({ path: "Product", operator: FilterOperator.EQ, value1: "HT-1000" }));
                    aFilters.push(new Filter({ path: "Product", operator: FilterOperator.EQ, value1: "HT-1001" }));
                    break;
                case "Category2":
                    aFilters.push(new Filter({ path: "Product", operator: FilterOperator.EQ, value1: "HT-1002" }));
                    aFilters.push(new Filter({ path: "Product", operator: FilterOperator.EQ, value1: "HT-1003" }));
                    break;
                default:
                    // "All": no restriction
                    break;
            }

            if (aFilters.length > 0) {
                return new Filter(aFilters, false); // false = OR
            }
            return undefined;
        },

        /**
         * Stores the selected key in the app state (e.g. for back navigation).
         *
         * @param {object} oCustomData app state data of the extension
         */
        getCustomAppStateDataExtension: function (oCustomData) {
            if (oCustomData) {
                var oSelect = this.getView().byId(CUSTOM_FILTER_ID);
                if (oSelect) {
                    oCustomData.Product = oSelect.getSelectedKey();
                }
            }
        },

        /**
         * Restores the selected key from the app state.
         *
         * @param {object} oCustomData app state data of the extension
         */
        restoreCustomAppStateDataExtension: function (oCustomData) {
            if (oCustomData) {
                var oSelect = this.getView().byId(CUSTOM_FILTER_ID);
                if (oSelect) {
                    oSelect.setSelectedKey(oCustomData.Product || "All");
                }
            }
        },

        /**
         * Change handler of the Select (not part of the course code).
         * The SmartFilterBar fires filterChange and the live search only for the
         * fields it creates itself, not for custom controls. Without this handler
         * the cards would not follow a change of the custom filter, because the
         * overview page uses live mode (no Go button).
         *
         * @param {sap.ui.base.Event} oEvent change event of the Select
         */
        onCustomProductCategoryChange: function (oEvent) {
            var oControl = oEvent.getSource();

            while (oControl && !oControl.isA("sap.ui.comp.smartfilterbar.SmartFilterBar")) {
                oControl = oControl.getParent();
            }
            if (oControl) {
                oControl.fireFilterChange();
                oControl.search();
            }
        }
    };
});
```

- Logic as in the course figures (Task 4.3 and 4.4): `getItem()`/`setItem()` replaced by `getSelectedKey()`/`setSelectedKey()`; `this.getView()` (public API) instead of `this.oView`.
- The course `switch` also has an empty `case "ALL"`; *All* falls into `default` here.
- **Not in the course:** `onCustomProductCategoryChange`. The SmartFilterBar fires `filterChange` and the live search only for the fields it creates itself (`_handleChange` in `SmartFilterBar`), not for custom controls; the OVP refreshes the cards on `search` only after a `filterChange` (`onGlobalFilterSearch` checks `filterChanged`). With `enableLiveFilter: true` there is no *Go* button, so without the handler the cards would ignore the custom filter until another filter changed. The handler walks up to the SmartFilterBar and calls `fireFilterChange()` and `search()`.

**Result 17.12.2026:** `list_functionality` offers nothing for OVP filters (see step 9). Hand edits, checked against `search_docs` (*Adding Custom Filters to Overview Page (OVP)*) and the SAPUI5 1.136.23 sources of `SmartFilterBar`, `FilterBar` and `sap/ovp/app/Main.controller`; `get_guidelines` read; `get_api_reference` for `SmartFilterBar#search`, `FilterBar#fireFilterChange`, `Select#change`, `Filter`. Manifest entries, fragment and controller in the same step. `run_manifest_validation` valid, `run_ui5_linter` only the accepted finding; mock server serves both files (`200`). **Tested live by the user (17.12.2026):** *Recent Sales* follows the custom filter.

**Test:** choose *Category 1*: *Recent Sales* shows only HT-1000 and HT-1001 (course: *5 of 6*).

## 11. Custom card `card01`

First `fiori-mcp` `list_functionality`; otherwise hand edits checked against `search_docs`: a component based on `sap.ovp.cards.custom` in `webapp/ext/customCard/` with content and header fragments, and the card `card01` in `sap.ovp` → `cards`. **The manifest entry and the component files come in the same step.** `get_guidelines` before the code; then `run_manifest_validation` and `run_ui5_linter`.

Course route (reference): Guided Development → *Add a custom card to an overview page*, step 1:

| Field | Value |
|---|---|
| Folder name | `customCard` |
| Card ID | `card01` |
| Fragment file name prefix | `CustomCardContent` |
| Controller file name prefix | `CustomCard` |

Steps 2–4: insert the snippets (`CustomCard.controller.js`, fragments, `manifest.json`).

**Manifest** (`sap.ovp` → `cards`):

```json
"card01": {
  "model": "mainModel",
  "template": "ztrainovpx.salesoverviewext.ext.customCard",
  "settings": {
    "title": "{{card01_title}}",
    "entitySet": "ZCDS_UX403_OVPX_00"
  }
}
```

**Component** `webapp/ext/customCard/Component.js` (extends `sap/ovp/cards/custom/Component`; names the fragments and the controller extension of `sap.ovp.cards.generic.Card`):

```js
sap.ui.define([
    "sap/ovp/cards/custom/Component"
], function (CustomCardComponent) {
    "use strict";

    /**
     * Custom card "Recent Products sold" (card01, course Task 5).
     * Content and header come from the fragments of this folder; the card
     * controller is extended with CustomCard.controller.js.
     */
    return CustomCardComponent.extend("ztrainovpx.salesoverviewext.ext.customCard.Component", {
        metadata: {
            properties: {
                contentFragment: {
                    type: "string",
                    defaultValue: "ztrainovpx.salesoverviewext.ext.customCard.CustomCardContent"
                },
                headerFragment: {
                    type: "string",
                    defaultValue: "ztrainovpx.salesoverviewext.ext.customCard.CustomCardHeader"
                }
            },
            customizing: {
                "sap.ui.controllerExtensions": {
                    "sap.ovp.cards.generic.Card": {
                        controllerName: "ztrainovpx.salesoverviewext.ext.customCard.CustomCard"
                    }
                }
            }
        }
    });
});
```

**Controller** `webapp/ext/customCard/CustomCard.controller.js`:

```js
sap.ui.define([], function () {
    "use strict";

    /**
     * Controller extension of the generic OVP card (sap.ovp.cards.generic.Card)
     * for the custom card "Recent Products sold".
     */
    return {
        /**
         * Returns the items binding of the card list, so that the card framework
         * can refresh it and hide the loading placeholder when data arrives.
         *
         * @returns {sap.ui.model.ListBinding|null} items binding of the list
         */
        getCardItemsBinding: function () {
            var oList = this.getView().byId("customCardList");
            return oList ? oList.getBinding("items") : null;
        }
    };
});
```

**Content** `webapp/ext/customCard/CustomCardContent.fragment.xml`:

```xml
<core:FragmentDefinition
    xmlns="sap.m"
    xmlns:core="sap.ui.core">
    <!-- Content of the custom card (course Task 5.2).
         custom: {_requestFrom: 'ovp_internal'} marks the read as a card request, as the
         standard OVP cards do: the overview page then adds the global filters, including
         the custom filter "Custom Product Category", to this list. -->
    <List
        id="customCardList"
        items="{
            path: '/ZCDS_UX403_OVPX_00',
            templateShareable: false,
            parameters: {
                custom: { _requestFrom: 'ovp_internal' }
            }
        }"
        growing="true"
        growingThreshold="3">
        <items>
            <StandardListItem title="{Product}" description="{ProductCategory}"/>
        </items>
    </List>
</core:FragmentDefinition>
```

**Header** `webapp/ext/customCard/CustomCardHeader.fragment.xml`:

```xml
<core:FragmentDefinition
    xmlns="sap.m"
    xmlns:core="sap.ui.core">
    <!-- Header of the custom card (course Task 5.3). The card view gets the app texts
         as model "@i18n" (not "i18n"), see sap/ovp/cards/generic/base/Component. -->
    <VBox>
        <Title text="{@i18n>card01_title}" class="sapUiSmallMargin"/>
    </VBox>
</core:FragmentDefinition>
```

Deviations from the course code, both found in the SAPUI5 1.136.23 sources of `sap.ovp`:

- **`custom: { _requestFrom: 'ovp_internal' }` in the list binding.** The OVP adds the global filters (SmartFilterBar plus `getCustomFilters`) only to card model reads that carry this internal parameter (`_overrideCardModelRead` in `sap/ovp/app/Main.controller`); the standard card templates set it in their bindings (`sap/ovp/cards/AnnotationHelper`). The documented alternative for custom cards, `setRelevantFilters` in the card controller, receives only the SmartFilterBar filters (`applyFiltersForCustomCards`), **not** the custom filter. Without the parameter the custom card would ignore both. The parameter is OVP-internal (not public API): check it after UI5 upgrades.
- **`{@i18n>card01_title}` instead of `{i18n>card01_title}`.** The card component sets the app texts on the card view as model `@i18n` (`sap/ovp/cards/generic/base/Component`); a model `i18n` does not exist there.
- `getCardItemsBinding` in the controller is not in the course; it lets the card framework refresh the list and hide the loading placeholder.

**Result 17.12.2026:** `list_functionality` offers no card functions (step 9). Hand edits, checked against `search_docs` (*Creating Custom Cards for Fiori Overview Pages*) and the sources named above; manifest entry, component, controller and both fragments in the same step. `run_manifest_validation` valid, `run_ui5_linter` only the accepted finding; mock server serves all four files (`200`). **Tested live by the user (17.12.2026):** the custom card follows the custom filter.

## 12. Test the app

Live preview (`npm.cmd run start-personal`) is the reference; `start-mock` for a quick check. Changes to `manifest.json`, fragments and controllers show up after a browser reload while the server runs. Open the preview without a stale `sap-iapp-state` parameter.

1. *Recent Sales* and *Recent Products sold* are shown; the custom card lists 3 products with *More [3/6]*.
2. Choose *Category 1* in *Custom Product Category*: both cards show only HT-1000 and HT-1001.
3. Choose *All*: both cards show all products again.

## 13. Deploy to the company sandbox

| Item | Value |
|---|---|
| BSP application | `ZUX403_OVPX` → `/sap/bc/ui5_ui5/sap/zux403_ovpx/` |
| Package | `$ZCODE_UX403_UI` (local, **not** the abapGit package); no transport |
| Config | `ui5-deploy.yaml` (tracked, placeholders); real host and client in the untracked `ui5-deploy.personal.yaml` |

1. Check `ui5-deploy.personal.yaml` first: target = the `url:` under `backend:` in `ui5.personal.yaml` (same client), **not** the first `url:` (`https://ui5.sap.com`); BSP `ZUX403_OVPX`, package `$ZCODE_UX403_UI`, no transport.
2. **Dry run first.** In your own terminal (`fiorielements-FE/`): `npm.cmd run deploy-test`, check the summary **including the target host**, then `npm.cmd run deploy`.
3. From a non-interactive shell (Claude Code), `fiori deploy` waits for a confirmation it cannot get. Build, then deploy with `--yes`:

   ```sh
   npm run build
   npx fiori deploy --config ui5-deploy.personal.yaml --testMode true --yes   # dry run, check the target host
   npx fiori deploy --config ui5-deploy.personal.yaml --yes                   # real deploy
   ```

4. Test `/sap/bc/ui5_ui5/sap/zux403_ovpx/index.html` in the sandbox.

**Result 17.12.2026:** `ui5-deploy.personal.yaml` checked first (target = backend of `ui5.personal.yaml`, same client, not `ui5.sap.com`; BSP `ZUX403_OVPX`, package `$ZCODE_UX403_UI`, no transport). `npm run build` (only the harmless note that there is no `i18n_en.properties`; the default file is the fallback), dry run with `--testMode true --yes` without problems, then `npx fiori deploy --config ui5-deploy.personal.yaml --yes`: BSP newly created, application index updated (`apps/ztrainovpx.salesoverviewext`), *Deployment Successful*. As in Ex19 the build also uploads `localService/` (mock metadata; harmless).

## Continue on another computer

- **Git** has everything except personal values: clone or `git pull`, then `npm ci` in `fiorielements-FE/` (Node ≥ 22.13, see `.nvmrc`).
- **Recreate the untracked files:** `ui5.personal.yaml` and `ui5-deploy.personal.yaml`.
- **Mock preview** works everywhere: `npm run start-mock`. Live preview and deploy need the office network.

---

## Conventions Carried Over

| From Ex15–Ex19 | Here |
|---|---|
| SAP system is the source of truth for `src/`; never edit it by hand | same, except the first-version DDLS/DDLX pulled into the sandbox ([Route](#route-from-ex18), Ex18) |
| `.abapgit.xml`: starting folder `/src/`, folder logic `PREFIX`, language `E` | copied, name changed |
| `*.pdf`, OS files, `*.personal.yaml`, `.vscode/`, browser captures (`debbug/`, `*.har`) ignored | same `.gitignore` |
| Front end in `fiorielements-FE/`; placeholders in `ui5*.yaml`, real values in `*.personal.yaml` | same |
| `@UI.*` in metadata extensions, data annotations in the view | same |
| Service registration as local object; deployment into `$ZCODE_UX403_UI` | same, BSP `ZUX403_OVPX` |
| README as status record; commit messages prefixed, e.g. `Ex20: …` | same |
| No system IDs, clients, user or host names in Git; Claude Code files local only | same |

One exercise per repository, so `main` is enough.

---

## Open Assumptions

- **Custom card and global filters.** Resolved in step 11: the card list carries `_requestFrom: 'ovp_internal'`, so the OVP adds the global and custom filters to its requests.
- **Generated file names.** Resolved: no Guided Development here; the files are named as in the README (`ext/OverViewPageExt.controller.js`, `ext/CustomFilter.fragment.xml`, `ext/customCard/…`).
- **Model name.** Resolved: the generator wrote `mainModel` (step 7).
- **UI5 version.** The custom card and custom filter guides target OVP V2; check that the snippets fit SAPUI5 1.136.

---

## Course Errata

- Task 3, table 65: entity type `ZCDS_UX403_OVP_01Type`; should be `ZCDS_UX403_OVP_##Type`.
- Task 4.1 names the guide *Add a custom filter to the filter bar*, step d) *Add a custom filter to an overview page*.
- Task 4.1 mentions `CustomCard.controller.js` (step 2) and `CustomFilter.controller.js` (step i), Task 4.3 `OverViewPageExt.controller.js`; all mean the filter controller.
- Task 4.3 figure: `case "ALL"`, but the item key is `All`; the case never matches (harmless, `All` means no filter).
- Task 5.3 says *Implement the CustomCardContent.fragment.xml* but describes and opens `CustomCardHeader.fragment.xml`; its figure is missing.
- *Category 1/2* filter by product, not by product category.

---

## Status

**Exercise finished (17.12.2026)**

- ✅ repository created; conventions, `.abapgit.xml` and `.gitignore` copied from Ex16
- ✅ Claude Code files protected by local Git hooks
- ✅ backend source prepared (steps 2–3) and extension code prepared (steps 10–11)
- ✅ route and lessons from Ex17–Ex19 carried over (17.12.2026)
- ✅ names and app ID confirmed; service registration in `$TMP`, repository public (17.12.2026)
- ✅ checklist *Before Scaffolding* completed (17.12.2026)
- ✅ package created and linked with abapGit (17.12.2026)
- ✅ first version of view and metadata extension written into `src/` from the Ex15 files and pushed (17.12.2026)
- ✅ backend objects pulled with abapGit and reactivated (17.12.2026)
- ✅ service registered as local object; `$metadata` verified (17.12.2026)
- ✅ backend pushed with abapGit (17.12.2026)
- ✅ Fiori Elements app generated, cleaned and validated (17.12.2026)
- ✅ table card, custom filter and custom card added and tested live (17.12.2026)
- ✅ deployed and tested in the sandbox (17.12.2026)

---

## Lessons Learned

*To be filled in during the exercise.* Carried over from Ex15 to Ex19:

- **Filter entity in the generator:** pick `ZCDS_UX403_OVPX_00Type`, not a value-help entity; check `sap.ovp.globalFilterEntitySet`.
- **npm scripts** run only inside `fiorielements-FE/`; the repository root has no `package.json`.
- **Stale `sap-iapp-state` links** cause *"Could not parse navigation variant from URL"*; open the app without the state parameter.
- **Deploy target:** the backend is the `url:` under `backend:`; check the target host in the `deploy-test` summary.
- **PowerShell may block `npm`** on Windows (*npm.ps1 is not digitally signed*, execution policy): call `npm.cmd` instead, e.g. `npm.cmd run start-mock`. Don't loosen the execution policy.
- **Generator 1.20.4 (OData V2 ALP, Ex16):** no `webapp/test/` folder (the scripts open the virtual `test/flp.html#app-preview`); `.vscode/launch.json` is written into the repository root; the app `.gitignore` lacks `*.personal.yaml`. Add `start-personal` and the deploy scripts with `ui5-deploy.personal.yaml`.
- **`ui5lint` asks for manifest version 2** (`no-outdated-manifest-version`): accepted in Ex15 and Ex16 for OData V2 Fiori Elements apps; no `ui5lint --fix`.
- **abapGit staging (Ex16):** if the service registration lands in the abapGit package, `SICF`, `IWSG` and a second `SUSH` are pushed, and the `SICF` file name contains system ID and client. Check the staging list before the first push and decide: `$TMP` (repository stays public) or keep it in the transport (repository private, as Ex16).
- **Backend via abapGit pull (Ex18, Ex19):** DDLS/DDLX written into `src/` in abapGit format were pulled without differences. The pull activated the view but **did not generate the `@OData.publish` service**; reactivating the view in ADT generated it. Service registration (`$TMP`) and abapGit push then worked as usual (`IWSV`, `IWMO`, `IWVB`, one `SUSH` with `S_SERVICE` defaults only; no `SICF`/`IWSG`). Steps 2–6.
- **abapGit commit messages (Ex19):** a push was committed with the system ID in its message; it was reworded and `main` force-pushed. Write abapGit commit messages without system names, e.g. `Ex20: …` (step 6).
- **Generator via `fiori-mcp` (Ex18, Ex19):** `generate_fiori_app_odata` writes a real FLP sandbox under `webapp/test/` and the real host and client into tracked files (`ui5*.yaml`, `.appGenInfo.json`, app `README.md`). Align with the predecessor app right after generation and remove `webapp/test/` (step 7).
- **OVP custom filter in live mode (Ex20):** the SmartFilterBar fires `filterChange` and the live search only for its own fields; a custom `Select` needs a `change` handler that calls `fireFilterChange()` and `search()` on the filter bar, otherwise the cards ignore it (step 10).
- **OVP custom card and filters (Ex20):** the overview page adds global and custom filters only to card reads with `custom: {_requestFrom: 'ovp_internal'}`; `setRelevantFilters` receives only the SmartFilterBar filters. In card fragments the app texts are model `@i18n`, not `i18n` (step 11).
- **Reading the UI5 sources (Ex20):** where documentation and course disagree with the behaviour, the `-dbg.js` sources of the exact version on the public UI5 CDN settled it (steps 10–11).
- **OVP without global filter entity set (Ex20):** `generate_fiori_app_odata` with `FE_OVP` wrote `globalFilterModel` but no `globalFilterEntitySet`; without it the SmartFilterBar has no entity. Add it after generation (step 7).
- **Wrong floorplan from the generator (Ex17):** generator 1.20.4 once produced a List Report instead of the requested ALP. Check `sourceTemplate.id` right after generation; here it must end in `:ovp` (step 7).
- **Metadata download (Ex18):** `download_odata_service_metadata` fetches only `$metadata`, not the `_VAN` annotation document; the generator downloads both, so the UI annotations are checked in `webapp/localService/` after step 7 (step 5).
- **MCP functions (Ex17–Ex19):** `list_functionality` offered nothing for annotations, but manifest settings (page and table settings). Its `create-controller-extension` and `add-building-block` need OData V4 (Ex19: *sap.fe.templates is missing* on a V2 app). Use MCP where it exists; otherwise hand edits checked against `search_docs`, then `run_manifest_validation` and `run_ui5_linter` (steps 9–11).
- **Manifest entry before its file (Ex19):** once `manifest.json` names a controller extension, the page fails with *Target was not found … reading 'getMetadata'* until the file exists (`404` in the browser capture). Create manifest entry and file in the same step. HAR files hold cookies and auth headers and are ignored (`debbug/`, `*.har`).
- **UI5 code (Ex19):** `get_guidelines` before writing code: module imports instead of globals, texts in `i18n.properties`; `get_api_reference` to check APIs against the sandbox version.
- **Live reload (Ex17):** with `start-mock` or `start-personal` running, changes to `manifest.json`, annotations, fragments and controllers show up after a browser reload, without a restart.
- **Deploy (Ex17–Ex19):** check `ui5-deploy.personal.yaml` first, dry run and check the target host. `fiori deploy` waits for a confirmation a non-interactive shell cannot give: after `npm run build`, `npx fiori deploy --config ui5-deploy.personal.yaml [--testMode true] --yes` runs through (step 13).

---

## Source

Exercise content based on *UX403, Unit 8, Solution 20: Extend an Overview Page with a Custom Filter and a Custom Card*. The course material is not part of this repository.
