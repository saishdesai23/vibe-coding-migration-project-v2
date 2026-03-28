# Accounting-Basic — Reverse-Engineered Analysis Document

**Repository:** `Accounting-Basic`
**Date of Assessment:** `2026-03-27`
**Analyst:** `Claude (reverse-engg-analysis-doc skill)`
**Report Version:** `1.0`

---

## INVENTORY

### Solution / Workspace Structure

| # | File / Module | Type |
|---|---|---|
| 1 | `Accounting Basic.sln` | Solution definition file (.NET 5.0) |
| 2 | `Accounting Basic/Accounting Basic` | Desktop WinExe project (VB.NET, .NET 5.0-windows) |
| 3 | `Point Of Sales Simple/Point Of Sales Simple` | Desktop WinExe project (VB.NET, .NET 5.0-windows) |

### Project 1: Accounting Basic — Source Modules

| # | Module / File | Type | Purpose |
|---|---|---|---|
| 1 | `MainForm.vb` | Screen (logic) | Primary application window with tabbed inventory and supplier management |
| 2 | `MainForm.Designer.vb` | Screen (layout) | UI layout for MainForm |
| 3 | `SplashAccount.vb` | Screen (logic) | Splash screen displaying version and copyright |
| 4 | `SplashAccount.Designer.vb` | Screen (layout) | UI layout for SplashAccount |
| 5 | `Initiate.vb` | Module | Database schema initialisation — creates all six tables |
| 6 | `FormatNumber.vb` | Utility | Number formatting utility (stub — empty implementation) |
| 7 | `Message.vb` | Utility | Message dialog utility (stub — empty implementation) |
| 8 | `ApplicationEvents.vb` | Module | Application lifecycle event handlers (stub) |
| 9 | `DataForm/DatabaseMake.vb` | Screen (logic) | Company profile setup — captures company metadata and writes to storage |
| 10 | `DataForm/DatabaseMake.Designer.vb` | Screen (layout) | UI layout for DatabaseMake |
| 11 | `AddUserForm/AddUser.vb` | Screen (logic) | User account creation — inserts credentials into Security table |
| 12 | `AddUserForm/AddUser.Designer.vb` | Screen (layout) | UI layout for AddUser |
| 13 | `AddUserForm/UpdateUser.vb` | Screen (logic) | User account update (stub — not implemented) |
| 14 | `AddUserForm/UpdateUser.Designer.vb` | Screen (layout) | UI layout for UpdateUser |
| 15 | `AddUserForm/DeleteUser.vb` | Screen (logic) | User account deletion (stub — not implemented) |
| 16 | `AddUserForm/DeleteUser.Designer.vb` | Screen (layout) | UI layout for DeleteUser |
| 17 | `Datagrid_EventForm_Inventory/Add_Inventory.vb` | Screen (logic) | Inventory item creation with supplier association |
| 18 | `Datagrid_EventForm_Inventory/Add_Inventory.Designer.vb` | Screen (layout) | UI layout for Add_Inventory |
| 19 | `Datagrid_EventForm_Inventory/UpdateItemView.vb` | Screen (logic) | Inventory item search and selection for update |
| 20 | `Datagrid_EventForm_Inventory/UpdateItemView.Designer.vb` | Screen (layout) | UI layout for UpdateItemView |
| 21 | `Datagrid_EventForm_Inventory/DeleteItemView.vb` | Screen (logic) | Inventory item search and deletion with confirmation |
| 22 | `Datagrid_EventForm_Inventory/DeleteItemView.Designer.vb` | Screen (layout) | UI layout for DeleteItemView |
| 23 | `Datagrid_EventForm_Supplier/Add_Supplier.vb` | Screen (logic) | Supplier record creation with auto-generated identifier |
| 24 | `Datagrid_EventForm_Supplier/Add_Supplier.Designer.vb` | Screen (layout) | UI layout for Add_Supplier |
| 25 | `Datagrid_EventForm_Supplier/UpdateSupplierView.vb` | Screen (logic) | Supplier search and selection for update |
| 26 | `Datagrid_EventForm_Supplier/UpdateSupplierView.Designer.vb` | Screen (layout) | UI layout for UpdateSupplierView |
| 27 | `Datagrid_EventForm_Supplier/DeleteSupplierView.vb` | Screen (logic) | Supplier search and deletion with confirmation |
| 28 | `Datagrid_EventForm_Supplier/DeleteSupplierView.Designer.vb` | Screen (layout) | UI layout for DeleteSupplierView |
| 29 | `My Project/Application.Designer.vb` | Entry Point | Application configuration — startup form, splash screen |

### Project 2: Point Of Sales Simple — Source Modules

| # | Module / File | Type | Purpose |
|---|---|---|---|
| 1 | `Main.vb` | Screen (logic) | POS main screen (stub — single close button) |
| 2 | `Main.Designer.vb` | Screen (layout) | UI layout for Main |
| 3 | `Login/Login.vb` | Screen (logic) | Login dialog (stub — no authentication logic) |
| 4 | `Login/Login.Designer.vb` | Screen (layout) | UI layout for Login |
| 5 | `ApplicationEvents.vb` | Module | Application lifecycle events (stub) |
| 6 | `My Project/Application.Designer.vb` | Entry Point | Application configuration — startup form |

### Configuration & Resource Files

| File | Purpose |
|---|---|
| `Accounting Basic/App.config` | Application configuration — connection string placeholder, diagnostic logging settings |
| `Accounting Basic/app.manifest` | Application manifest — execution level, DPI awareness |
| `Accounting Basic/My Project/app.manifest` | Nested application manifest |
| `Accounting Basic/My Project/launchSettings.json` | Debug launch profile configuration |
| `Point Of Sales Simple/My Project/app.manifest` | Application manifest for POS project |
| `.editorconfig` | Code style rules — IntelliCode inferred settings |
| `.gitignore` | Version control exclusions — standard .NET patterns |
| `.vscode/launch.json` | VS Code debug configuration — .NET attach profile |
| `Accounting Basic/saved.txt` | Saved data file (minimal content) |

### Summary Counts

| Category | Count |
|---|---|
| Solutions / Workspaces | 1 |
| Projects | 2 |
| Screens / Forms | 14 |
| Modules / Classes (non-screen) | 5 |
| Resource / localisation files | 0 |
| Config files | 9 |

---

## LAYER 1 — System Architecture Document

> See [Appendix A — Layer Descriptions](#appendix-a--layer-descriptions) for guidance on what this layer covers and why it matters.

### 1.1 System Overview

**Accounting-Basic** is a dual-application Windows desktop system comprising two independent executables: **Accounting Basic** (inventory and supplier management) and **Point Of Sales Simple** (point-of-sale interface). Both target .NET 5.0-windows and use VB.NET with Windows Forms for the user interface. The system persists all data in a single SQLite embedded database file stored at a hardcoded local path.

The **Accounting Basic** project is the primary active system. It provides a tabbed main form for viewing inventory items and suppliers, with child forms for creating, updating, and deleting records across three domains: inventory items, suppliers, and user accounts. A company setup form captures business metadata on first run. The system uses raw ADO.NET with the System.Data.SQLite provider — no ORM or repository pattern is employed. All business logic, data access, and validation are co-located within form event handlers.

The **Point Of Sales Simple** project is in stub/template state with minimal implementation. It contains a login form template (with TODO comments for custom authentication) and a main form with only a close button. No business logic, database access, or POS functionality is implemented.

Both projects contain stub modules (FormatNumber, Message) with empty implementations, indicating planned but unfinished features.

### 1.2 Application Entry Point

- **Startup Object**: `Accounting_Basic.MainForm` (Accounting Basic); `Point_Of_Sales_Simple.Main` (POS)
- **Splash Screen**: `SplashAccount` (Accounting Basic only)
- **Startup Sequence**:
  1. Application bootstrap loads splash screen (SplashAccount) displaying version and copyright from assembly metadata
  2. MainForm.Load checks for existence of application folder (`C:\Account Basic\`); creates it if missing
  3. Checks if database file (`ACCOUNTBOOK.db`) exists; if not, calls `Initiate.createDatabase()` to create all six tables
  4. MainForm.Shown checks if MyCompany table is empty; if empty, shows DatabaseMake form for first-time company setup
  5. Loads company metadata and populates inventory/supplier data grids; starts clock timer

### 1.3 Layer Separation

The codebase has no formal layer separation. All concerns are co-located within screen logic modules.

| Concern | Current Location |
|---|---|
| UI rendering | Screen layout definitions (*.Designer.vb) + screen logic modules (*.vb) |
| Business logic | Inline in form event handlers (button click, text changed, form load) |
| Data access | Inline SQL commands constructed within each form's event handlers |
| Storage schema | Constants in Initiate.vb module — CREATE TABLE statements as string literals |

### 1.4 External Dependencies

| Package / Library | Version | Purpose | Portability |
|---|---|---|---|
| `System.Data.SQLite` | 1.0.115.5 | SQLite ADO.NET provider — database access | [PORTABILITY: RISK] — requires platform-specific native binary (x86/x64) |
| `System.Data.SQLite.Core` | 1.0.115.5 | Core SQLite native binaries | [PORTABILITY: RISK] — includes platform-specific unmanaged code |
| `Microsoft.Extensions.Configuration.UserSecrets` | 5.0.0 | User secrets configuration | Low risk — pure .NET Standard; configured but not actively used |
| `System.Windows.Forms` | (built-in) | Windows Forms UI framework | [PORTABILITY: RISK] — Windows-only; no cross-platform equivalent |
| `System.Drawing` | (built-in) | Graphics and image support | [PORTABILITY: RISK] — deprecated on non-Windows platforms |
| `Microsoft.VisualBasic` | (built-in) | VB.NET runtime support library | Low risk — cross-platform .NET component |

**Standard library modules used**: System.Data, System.IO, System.Data.SQLite, Microsoft.VisualBasic, System.Windows.Forms, System.Drawing

### 1.5 External Service Connections

| Connection | Type | Details | Risk |
|---|---|---|---|
| SQLite database file | Relational (embedded file) | `C:\Account Basic\ACCOUNTBOOK.db` — hardcoded absolute path | [RISK: HIGH] — non-portable; fails on non-Windows or if C: drive is absent |
| Application folder | File system | `C:\Account Basic\` — created at startup if missing | [RISK: HIGH] — hardcoded path; may require elevated permissions |

### 1.6 Recommended Target Layer Pattern

Based on the co-located single-tier architecture found in 1.3, the following four-layer pattern is recommended for reimplementation:

| Layer | Responsibility | Maps from Source Codebase |
|---|---|---|
| Presentation Layer | All user-facing interaction — form rendering, input capture, display formatting | MainForm.vb, SplashAccount.vb, all child form *.vb and *.Designer.vb files |
| Application Layer | Use case orchestration — coordinates domain operations, manages form-to-form navigation | Extracted from button click and form event handlers in MainForm.vb and child forms |
| Domain Layer | Business rules and entities — validation, ID generation, data integrity invariants | Extracted from inline logic in Add_Inventory.vb, Add_Supplier.vb, AddUser.vb, DatabaseMake.vb |
| Infrastructure Layer | Storage, I/O, external calls — database access, file system operations | Inline SQL commands from all forms; Initiate.vb schema creation; connection string management |

### 1.7 Portability Flags

| # | Item | Risk | Notes |
|---|---|---|---|
| P-1 | Target framework `net5.0-windows` | [PORTABILITY: RISK] | Windows-only target; .NET 5.0 is end-of-life; recommend upgrading to .NET 8.0+ if staying on desktop |
| P-2 | Windows Forms UI framework | [PORTABILITY: RISK] | No cross-platform equivalent; complete UI rewrite required for web or mobile migration |
| P-3 | Hardcoded path `C:\Account Basic\ACCOUNTBOOK.db` | [PORTABILITY: RISK] | Absolute Windows path; use environment-aware path resolution (application data folder) |
| P-4 | System.Data.SQLite native binaries | [PORTABILITY: RISK] | Requires platform-specific x86/x64 unmanaged library; consider Microsoft.Data.Sqlite as alternative |
| P-5 | Synchronous I/O throughout | [PORTABILITY: RISK] | All database calls block the UI thread; web/mobile targets require asynchronous patterns |
| P-6 | VB.NET language | [PORTABILITY: RISK] | Limited ecosystem support compared to C# or TypeScript; fewer developers available for maintenance |

---

## LAYER 2 — Data Model Document

> See [Appendix A — Layer Descriptions](#appendix-a--layer-descriptions) for guidance on what this layer covers and why it matters.

### 2.1 Persistent Storage Overview

The system uses **SQLite** as its sole persistence mechanism. A single database file (`ACCOUNTBOOK.db`) is stored at the hardcoded path `C:\Account Basic\`. The database is initialised on first application launch by `Initiate.createDatabase()`, which executes six CREATE TABLE statements sequentially. No ORM is used; all access is via raw ADO.NET SQL commands through the System.Data.SQLite provider. Connection strings are hardcoded in each form that accesses the database. The database contains **6 tables**: Inventory, Supplier, Sales, Management, Security, MyCompany.

### 2.2 Entity Catalogue

---

**ENTITY: Inventory**
Description: Product/item master data. Maintains stock of goods with pricing and tax information. Each item is linked to a supplier company.

| Attribute | Canonical Type | Constraints | Notes |
|---|---|---|---|
| Item_Id | Integer | Primary Key, NOT NULL | Declared as INT but populated with text values (format: "SupplierPrefix_ProductCode"); type mismatch [RISK: MEDIUM] |
| Code | Text | NOT NULL | Product code used for lookup and search |
| ProductName | Text | NOT NULL | Display name of product |
| Company_Id | Text | NOT NULL | Implicit foreign reference to Supplier.Company_Id — no FK constraint |
| Quantity | Text | Nullable | Stock quantity; stored as NCHAR text instead of Integer [RISK: MEDIUM] |
| UnitPrice | Decimal | Nullable | Price per unit; stored as NUM (dynamic SQLite type) [RISK: HIGH] — precision loss for financial values |
| UnitTax | Decimal | Nullable | Tax amount per unit; stored as NUM [RISK: HIGH] — precision loss for financial values |

**Invariants:**
- INVARIANT-1: Item_Id must be unique per inventory entry (enforced by Primary Key)
- INVARIANT-2: Code must be provided for all items
- INVARIANT-3: Company_Id must reference an existing Supplier record (not enforced at database level)

**Migration notes:**
- Change Quantity from Text (NCHAR) to Integer with CHECK constraint >= 0
- Change UnitPrice and UnitTax to Decimal with fixed precision (e.g., DECIMAL(15,2))
- Add explicit FOREIGN KEY constraint on Company_Id referencing Supplier.Company_Id
- Resolve Item_Id type mismatch — change to Text to match actual usage pattern
- Add NOT NULL constraints on Quantity, UnitPrice, UnitTax if business requires them

---

**ENTITY: Supplier**
Description: Supplier/vendor master data. Maintains company information for suppliers from whom inventory items are sourced. Includes cash flow tracking.

| Attribute | Canonical Type | Constraints | Notes |
|---|---|---|---|
| Company_Id | Text | Primary Key (composite), NOT NULL | Auto-generated identifier; format: "SLite_" + first word of company name |
| Registration | Text | Nullable | Business registration number |
| CompanyName | Text | Primary Key (composite), NOT NULL | Legal name of supplier company |
| CompanyAddress | Text | Nullable | Physical address |
| CompanyTelephone | Text | Nullable | Contact telephone number |
| CashFLOW | Decimal | Nullable | Cash balance or flow tracking; stored as NUM [RISK: HIGH] — precision loss |

**Invariants:**
- INVARIANT-4: Composite key (Company_Id, CompanyName) must be unique
- INVARIANT-5: Company_Id and CompanyName are required

**Migration notes:**
- Composite primary key is redundant if Company_Id is globally unique — consider single-column PK
- Change CashFLOW to Decimal with fixed precision (DECIMAL(15,2))
- Add NOT NULL constraints on Registration, CompanyAddress, CompanyTelephone if business requires

---

**ENTITY: Sales**
Description: Sales transaction records. Links inventory items to sale events with timestamps.

| Attribute | Canonical Type | Constraints | Notes |
|---|---|---|---|
| Id_Receipt | Integer | Primary Key, NOT NULL | Unique receipt identifier |
| Date | Decimal | NOT NULL | Transaction date stored as numeric value [RISK: MEDIUM] — opaque encoding, no timezone |
| Item_Id | Text | NOT NULL | Implicit foreign reference to Inventory.Item_Id — no FK constraint |

**Invariants:**
- INVARIANT-6: Id_Receipt must be unique per transaction
- INVARIANT-7: Item_Id must reference an existing Inventory record (not enforced at database level)

**Migration notes:**
- Change Date to DateTime with explicit timezone handling (store as UTC)
- Add quantity_sold, unit_price_at_sale, and total_amount fields — critical missing transaction data
- Add explicit FOREIGN KEY constraint on Item_Id referencing Inventory.Item_Id
- Add receipt_status field (Enumeration: DRAFT, COMPLETE, CANCELLED) for workflow tracking

---

**ENTITY: MyCompany**
Description: Company configuration singleton. Stores metadata about the business using the application, including tax and currency settings.

| Attribute | Canonical Type | Constraints | Notes |
|---|---|---|---|
| MyCompany_Id | Integer | Primary Key, NOT NULL | Auto-generated; format: "SLite_" + first word of company name |
| CompanyName | Text | NOT NULL | Display name of the business |
| CompanyRegistration | Text | NOT NULL | Business registration or tax identifier |
| CompanyAddress | Text | NOT NULL | Registered business address |
| CompanyTelephone | Text | NOT NULL | Primary contact telephone |
| Tax | Text | Nullable | Default tax rate stored as NCHAR text instead of Decimal [RISK: MEDIUM] |
| Currency | Text | Nullable | Currency code (e.g., "RM", "USD") — no validation constraint |

**Invariants:**
- INVARIANT-8: Only one row should exist (singleton pattern — not enforced at database level)
- INVARIANT-9: CompanyName, CompanyRegistration, CompanyAddress, CompanyTelephone are mandatory

**Migration notes:**
- Change Tax to Decimal(5,2) for percentage-based tax rates
- Add CHECK constraint on Currency to restrict to approved values
- Add UNIQUE or singleton enforcement mechanism

---

**ENTITY: Management**
Description: Staff/employee directory. Maintains user profile information including contact details and assigned duties.

| Attribute | Canonical Type | Constraints | Notes |
|---|---|---|---|
| Id_UserName | Text | Primary Key, NOT NULL | Unique username identifier |
| ContactNumber | Text | Nullable | Employee contact telephone |
| Address | Text | Nullable | Employee residential address |
| Duty | Text | Nullable | Role or job duty — free-text, no enumeration [RISK: MEDIUM] |

**Invariants:**
- INVARIANT-10: Id_UserName must be globally unique

**Migration notes:**
- Add foreign key relationship to Security table
- Change Duty to Enumeration with defined role values
- Add is_active Boolean for soft-delete capability
- Add created_date and updated_date audit fields

---

**ENTITY: Security**
Description: Authentication credentials. Maintains login credentials for system access.

| Attribute | Canonical Type | Constraints | Notes |
|---|---|---|---|
| Log_Id | Integer | Primary Key, NOT NULL | Authentication record identifier |
| Name | Text | NOT NULL | Username or display name for login |
| Password | Text | NOT NULL | Password stored as plaintext [RISK: CRITICAL] — no hashing or encryption |

**Invariants:**
- INVARIANT-11: Log_Id must be unique
- INVARIANT-12: Name and Password must be provided

**Migration notes:**
- [CRITICAL] Hash passwords using bcrypt, Argon2, or PBKDF2; store hash and salt separately
- Add foreign key relationship to Management.Id_UserName
- Add password_changed_date, failed_login_attempts, last_login_date fields
- Add is_active Boolean for account lock/deactivation

---

### 2.3 Relationship Catalogue

| Relationship | Cardinality | Description |
|---|---|---|
| Inventory → Supplier | N to 1 | Each inventory item belongs to one supplier; one supplier can have many items. Linked via Company_Id. [RISK: MEDIUM] — no foreign key constraint; orphan inventory records possible |
| Sales → Inventory | N to 1 | Each sale references one inventory item; one item can appear in many sales. Linked via Item_Id. [RISK: MEDIUM] — no foreign key constraint; orphan sales records possible |
| Management ↔ Security | 1 to 1 | Each management record should correspond to one security record. Linked via Id_UserName ↔ Name. [RISK: HIGH] — no foreign key constraint; records can exist independently in either table |

### 2.4 Canonical Type Mapping Reference

| Source Language Type | Storage Representation | Canonical Type | Notes |
|---|---|---|---|
| Integer (VB.NET) | INTEGER | Integer | Direct mapping |
| String (VB.NET) | NCHAR / TEXT | Text | NCHAR is fixed-width Unicode; TEXT is variable-width |
| Double / Single (VB.NET) | NUM / REAL | Decimal | [RISK: HIGH] — precision loss for financial values; use DECIMAL with fixed precision |
| Boolean (VB.NET) | INTEGER (0/1) | Boolean | SQLite lacks native Boolean; use Integer with CHECK constraint |
| DateTime (VB.NET) | NUM / TEXT (ISO 8601) | DateTime | [RISK: MEDIUM] — confirm timezone handling; prefer UTC storage |
| Byte() (VB.NET) | BLOB | Blob | Binary large object |
| Nothing (VB.NET) | NULL | Null | Nullable field representation |
| Enum (VB.NET) | INTEGER / TEXT | Enumeration | List all named values explicitly |

### 2.5 Data Quality Risk Register

| # | Risk | Severity | Affected Entity / Attribute | Recommended Resolution |
|---|---|---|---|---|
| DQ-1 | UnitPrice stored as floating-point NUM | [RISK: HIGH] | Inventory.UnitPrice | Store as integer minor units (cents) or DECIMAL(15,2) |
| DQ-2 | UnitTax stored as floating-point NUM | [RISK: HIGH] | Inventory.UnitTax | Store as integer minor units or DECIMAL(15,2) |
| DQ-3 | CashFLOW stored as floating-point NUM | [RISK: HIGH] | Supplier.CashFLOW | Store as DECIMAL(15,2) with audit log for adjustments |
| DQ-4 | Quantity stored as Text (NCHAR) | [RISK: MEDIUM] | Inventory.Quantity | Change to Integer with CHECK >= 0 |
| DQ-5 | Date stored as numeric without timezone | [RISK: MEDIUM] | Sales.Date | Use DateTime with explicit UTC timezone |
| DQ-6 | Tax stored as Text instead of Decimal | [RISK: MEDIUM] | MyCompany.Tax | Change to DECIMAL(5,2) for percentage |
| DQ-7 | Missing transaction amount fields | [RISK: HIGH] | Sales (table-level) | Add quantity_sold, unit_price_at_sale, total_amount |
| DQ-8 | Password stored as plaintext | [RISK: CRITICAL] | Security.Password | Implement password hashing (bcrypt/Argon2) |
| DQ-9 | No foreign key constraints anywhere | [RISK: HIGH] | All tables | Add explicit FK constraints with ON DELETE rules |
| DQ-10 | No audit fields on any table | [RISK: MEDIUM] | All tables | Add created_date, updated_date columns |
| DQ-11 | Item_Id type mismatch (INT vs text values) | [RISK: MEDIUM] | Inventory.Item_Id | Change schema to Text to match actual usage |
| DQ-12 | Composite PK redundancy | [RISK: MEDIUM] | Supplier (Company_Id, CompanyName) | Use single-column PK on Company_Id |

---

## LAYER 3 — Business Logic Document

> See [Appendix A — Layer Descriptions](#appendix-a--layer-descriptions) for guidance on what this layer covers and why it matters.

### 3.1 Business Rule Catalogue

---

**RULE-1: Generate Supplier Identifier**
Category: Calculation
Trigger: User enters company name in supplier creation form
Source: `Add_Supplier.vb` — company name text changed handler

Description:
When a company name is entered, the system automatically generates a supplier identifier by extracting the first word of the company name and prefixing it with "SLite_".

Pseudocode:
```
PROCEDURE GenerateCompanyId(companyName: Text) RETURNS Text
  PRECONDITION: companyName is not empty
  BEGIN
    firstWord := SPLIT(companyName, " ")[0]
    RETURN "SLite_" + firstWord
  END
```

References: (→ L2.Supplier) (→ L5.OP-11)

---

**RULE-2: Generate Inventory Item Identifier**
Category: Calculation
Trigger: User enters product name in inventory creation form
Source: `Add_Inventory.vb` — product name text changed handler

Description:
When a product name is entered, the system generates an item identifier by concatenating the first word of the selected supplier name with the first word of the product name, separated by an underscore.

Pseudocode:
```
PROCEDURE GenerateItemId(productName: Text, supplierName: Text) RETURNS Text
  PRECONDITION: productName is not empty AND supplierName is not empty
  BEGIN
    productPrefix := SPLIT(productName, " ")[0]
    supplierPrefix := SPLIT(supplierName, " ")[0]
    RETURN supplierPrefix + "_" + productPrefix
  END
```

References: (→ L2.Inventory) (→ L5.OP-07)

---

**RULE-3: Generate Company Database Name**
Category: Calculation
Trigger: User enters company name in company setup form
Source: `DatabaseMake.vb` — company name text changed handler

Description:
When the business owner enters their company name during initial setup, the system generates a database name identifier using the same "SLite_" prefix pattern as supplier identifiers.

Pseudocode:
```
PROCEDURE GenerateDatabaseName(companyName: Text) RETURNS Text
  PRECONDITION: companyName is not empty
  BEGIN
    firstWord := SPLIT(companyName, " ")[0]
    RETURN "SLite_" + firstWord
  END
```

References: (→ L2.MyCompany) (→ L5.OP-05)

---

**RULE-4: Populate Supplier Details on Selection**
Category: Validation
Trigger: User selects a supplier from the dropdown in inventory creation form
Source: `Add_Inventory.vb` — supplier combo box selection changed handler

Description:
When the user selects a supplier from the dropdown, the system queries the supplier table and auto-populates the company identifier, address, and telephone fields. This ensures the inventory item is associated with valid supplier data.

Pseudocode:
```
PROCEDURE PopulateSupplierDetails(selectedSupplierName: Text)
  PRECONDITION: selectedSupplierName matches an existing Supplier record
  BEGIN
    supplierRecord := [Repository].findByName("Supplier", selectedSupplierName)
    IF supplierRecord IS Null THEN
      RAISE ERROR(SUPPLIER_NOT_FOUND, 'Selected supplier does not exist')
    END IF
    RETURN {
      companyId: supplierRecord.Company_Id,
      address: supplierRecord.CompanyAddress,
      telephone: supplierRecord.CompanyTelephone
    }
  END
```

References: (→ L2.Supplier) (→ L5.OP-14)

---

**RULE-5: First-Run Company Setup Required**
Category: Workflow
Trigger: Application startup — main form shown event
Source: `MainForm.vb` — form shown handler

Description:
On every application startup, the system checks whether the company configuration table contains any records. If the table is empty (first run), the system forces the user to complete company setup before accessing the main application. This ensures company metadata is always available for display and business operations.

Pseudocode:
```
PROCEDURE CheckFirstRunSetup()
  BEGIN
    recordCount := [Repository].count("MyCompany")
    IF recordCount = 0 THEN
      NAVIGATE_TO(CompanySetupScreen)
    ELSE
      companyInfo := [Repository].findFirst("MyCompany")
      DISPLAY(companyInfo.CompanyName, companyInfo.CompanyRegistration)
    END IF
  END
```

References: (→ L2.MyCompany) (→ L4.SCR-03) (→ L4.SCR-04) (→ L5.OP-02)

---

**RULE-6: Database Auto-Initialisation**
Category: Workflow
Trigger: Application startup — main form load event
Source: `MainForm.vb` — form load handler; `Initiate.vb` — createDatabase method

Description:
On application startup, the system verifies that both the application directory and the database file exist. If either is missing, the system creates them automatically. The database schema (all six tables) is created in a single initialisation pass, ensuring the system is ready for use without manual setup.

Pseudocode:
```
PROCEDURE InitialiseDatabase(folderPath: Text, databaseFile: Text)
  BEGIN
    IF NOT DirectoryExists(folderPath) THEN
      CreateDirectory(folderPath)
    END IF
    fullPath := COMBINE(folderPath, databaseFile)
    IF NOT FileExists(fullPath) THEN
      FOR EACH tableDef IN [Inventory, Supplier, Sales, Security, Management, MyCompany] DO
        [Repository].executeSchema(tableDef.createStatement)
      END FOR
    END IF
  END
```

References: (→ L2.Inventory) (→ L2.Supplier) (→ L2.Sales) (→ L2.Management) (→ L2.Security) (→ L2.MyCompany) (→ L5.OP-01)

---

**RULE-7: Confirm Before Delete**
Category: Workflow
Trigger: User clicks delete button for inventory item or supplier
Source: `DeleteItemView.vb` — delete button handler; `DeleteSupplierView.vb` — delete button handler

Description:
Before any deletion operation, the system displays a confirmation dialog to the user showing the name/code of the record to be deleted. The deletion proceeds only if the user explicitly confirms. This prevents accidental data loss.

Pseudocode:
```
PROCEDURE ConfirmAndDelete(entityType: Text, identifierValue: Text)
  BEGIN
    userResponse := SHOW_CONFIRMATION("Do you want to delete this item?: " + identifierValue)
    IF userResponse = NO THEN
      RETURN
    END IF
    [Repository].delete(entityType, identifierValue)
    REFRESH_DISPLAY()
  END
```

References: (→ L2.Inventory) (→ L2.Supplier) (→ L5.OP-10) (→ L5.OP-13)

---

**RULE-8: Search by Partial Match**
Category: Validation
Trigger: User types in search text box on update or delete screens
Source: `UpdateItemView.vb`, `DeleteItemView.vb`, `UpdateSupplierView.vb`, `DeleteSupplierView.vb`

Description:
All search functionality uses partial text matching. The system wraps the user's search input in wildcards and queries the database for records where the target field contains the search text anywhere within the value. Results are displayed in a data grid for selection.

Pseudocode:
```
PROCEDURE SearchByPartialMatch(tableName: Text, fieldName: Text, searchText: Text) RETURNS ResultSet
  PRECONDITION: searchText is not empty
  BEGIN
    pattern := "%" + searchText + "%"
    results := [Repository].findWhere(tableName, fieldName + " LIKE " + pattern)
    RETURN results
  END
```

References: (→ L2.Inventory) (→ L2.Supplier) (→ L5.OP-03) (→ L5.OP-04) (→ L5.OP-08) (→ L5.OP-09) (→ L5.OP-12)

---

**RULE-9: Clear Form After Successful Insert**
Category: Workflow
Trigger: Successful insertion of inventory item or user account
Source: `Add_Inventory.vb` — save handler; `AddUser.vb` — add user handler

Description:
After a record is successfully inserted, the system shows a success message and then clears all input fields, preparing the form for the next entry. This implements a "create another" workflow pattern.

Pseudocode:
```
PROCEDURE HandleSuccessfulInsert(formFields: List)
  BEGIN
    SHOW_MESSAGE("Success added")
    FOR EACH field IN formFields DO
      field.value := EMPTY
    END FOR
  END
```

References: (→ L5.OP-06) (→ L5.OP-07)

---

**RULE-10: Refresh Parent Grid After Child Form Action**
Category: Workflow
Trigger: Inventory item created, updated, or deleted via child form
Source: `Add_Inventory.vb` — form closing handler

Description:
When a child form (add/update/delete inventory) completes an action or is closed, the main form's inventory data grid is refreshed to reflect the latest data. This ensures the parent view always shows current state.

Pseudocode:
```
PROCEDURE RefreshParentOnClose()
  BEGIN
    parentForm := GET_PARENT_FORM()
    parentForm.ReloadInventoryGrid()
    parentForm.RefreshDisplay()
  END
```

References: (→ L4.SCR-03) (→ L4.SCR-08) (→ L5.OP-03)

---

### 3.2 State Transition Tables

No state transition lifecycles were found in the codebase. No entity has a status, state, or lifecycle field. Records exist or are deleted; no draft/submitted/approved/cancelled workflow is implemented.

### 3.3 Business Invariants

| # | Invariant | Enforced By |
|---|---|---|
| INVARIANT-1 | Item_Id must be unique per inventory entry | Primary Key constraint; RULE-2 (generation) |
| INVARIANT-2 | Code must be provided for all inventory items | RULE-3 (UI input) — no database NOT NULL enforcement visible |
| INVARIANT-3 | Company_Id must reference an existing Supplier | RULE-4 (combo box population) — no FK constraint |
| INVARIANT-4 | Composite key (Company_Id, CompanyName) must be unique for suppliers | Primary Key constraint |
| INVARIANT-5 | Company_Id and CompanyName are required for suppliers | RULE-1 (UI input) — no database enforcement |
| INVARIANT-6 | Id_Receipt must be unique per sales transaction | Primary Key constraint |
| INVARIANT-7 | Sales.Item_Id must reference an existing Inventory record | Application logic only — no FK constraint |
| INVARIANT-8 | Only one MyCompany record should exist (singleton) | RULE-5 (first-run check) — no database enforcement |
| INVARIANT-9 | Company metadata fields are mandatory | RULE-3 (UI input) — no database NOT NULL on all fields |
| INVARIANT-10 | Management.Id_UserName must be globally unique | Primary Key constraint |
| INVARIANT-11 | Security.Log_Id must be unique | Primary Key constraint |
| INVARIANT-12 | Security.Name and Password must be provided | UI input only — [RISK: CRITICAL] password stored plaintext |

### 3.4 Domain Constants

| Constant | Value | Purpose |
|---|---|---|
| COMPANY_ID_PREFIX | "SLite_" | Prefix for auto-generated Company_Id and MyCompany_Id identifiers |
| ITEM_ID_SEPARATOR | "_" | Separator between supplier prefix and product code in Item_Id generation |
| DATABASE_FILE_NAME | "ACCOUNTBOOK.db" | SQLite database file name |
| DATABASE_PATH | "C:\Account Basic" | Hardcoded absolute path to application data directory |
| CONNECTION_STRING | "Data Source=C:\Account Basic\ACCOUNTBOOK.db" | Hardcoded SQLite connection string |
| CURRENCY_RM | "RM" | Malaysian Ringgit currency code |
| CURRENCY_USD | "USD" | US Dollar currency code |
| PRICE_FORMAT | "N2" | Two decimal place formatting for currency display |

---

## LAYER 4 — Interaction Model Document

> See [Appendix A — Layer Descriptions](#appendix-a--layer-descriptions) for guidance on what this layer covers and why it matters.

### 4.1 Screen Inventory

| Screen ID | Source Module | Purpose | Entry Trigger |
|---|---|---|---|
| SCR-01 | `SplashAccount.vb` | Splash screen displaying version and copyright | Application startup |
| SCR-02 | `Login/Login.vb` | Login dialog for POS system (stub — not implemented) | POS application startup |
| SCR-03 | `MainForm.vb` | Primary tabbed interface for inventory and supplier management | Post-splash initialisation |
| SCR-04 | `DataForm/DatabaseMake.vb` | Company profile and settings configuration | First-run setup or "Company Details" button |
| SCR-05 | `AddUserForm/AddUser.vb` | Create new user account with login credentials | "Add User" button on main form |
| SCR-06 | `AddUserForm/UpdateUser.vb` | Update existing user credentials (stub — not implemented) | "Update User" button |
| SCR-07 | `AddUserForm/DeleteUser.vb` | Delete user account (stub — not implemented) | "Delete User" button |
| SCR-08 | `Datagrid_EventForm_Inventory/Add_Inventory.vb` | Add new inventory item with supplier association | "Add Item" button on inventory tab |
| SCR-09 | `Datagrid_EventForm_Inventory/UpdateItemView.vb` | Search and select inventory items for update | "Update Item" button on inventory tab |
| SCR-10 | `Datagrid_EventForm_Inventory/DeleteItemView.vb` | Search and delete inventory items with confirmation | "Delete Item" button on inventory tab |
| SCR-11 | `Datagrid_EventForm_Supplier/Add_Supplier.vb` | Add new supplier record | "Add Supplier" button on supplier tab |
| SCR-12 | `Datagrid_EventForm_Supplier/UpdateSupplierView.vb` | Search and select supplier records for update | "Update Supplier" button on supplier tab |
| SCR-13 | `Datagrid_EventForm_Supplier/DeleteSupplierView.vb` | Search and delete supplier records with confirmation | "Delete Supplier" button on supplier tab |
| SCR-14 | `Main.vb` (POS project) | POS main screen (stub — close button only) | POS application launch |

### 4.2 Screen Specifications

---

**SCREEN: SCR-01 — Splash Screen**
Source Module: `SplashAccount.vb`
Purpose: Display application branding, version, and copyright during startup
Entry conditions: Application bootstrap triggers splash display
Exit conditions: Splash auto-closes after initialisation completes

**Data displayed:**

| Field | Source Entity / Attribute | Mode |
|---|---|---|
| Application Title | Assembly metadata (Title) | Read-only |
| Version | Assembly metadata (Major.Minor) | Read-only |
| Copyright | Assembly metadata (Copyright) | Read-only |

**User actions:**

---

ACTION: Load Splash
Trigger: Form load event
Precondition: Assembly metadata available
System response: Display title, version, and copyright text
Failure path: Use assembly file name without extension if title is empty
Pseudocode:
```
PROCEDURE LoadSplash()
  BEGIN
    IF Application.Title IS NOT EMPTY THEN
      displayTitle := Application.Title
    ELSE
      displayTitle := AssemblyName WITHOUT extension
    END IF
    versionText := FORMAT(Application.Version, "{Major}.{Minor}")
    copyrightText := Application.Copyright
    DISPLAY(displayTitle, versionText, copyrightText)
  END
```

---

**SCREEN: SCR-02 — Login (POS)**
Source Module: `Login/Login.vb`
Purpose: User authentication gateway for Point of Sales system
Entry conditions: POS application startup
Exit conditions: OK or Cancel button clicked — form closes without authentication

**Data displayed:**

| Field | Source Entity / Attribute | Mode |
|---|---|---|
| Username | (not implemented) | Editable |
| Password | (not implemented) | Editable |

**User actions:**

---

ACTION: OK Button
Trigger: OK button clicked
Precondition: None (no validation implemented)
System response: Close form
Failure path: None
Pseudocode:
```
PROCEDURE HandleOk()
  BEGIN
    CLOSE form
  END
```

---

ACTION: Cancel Button
Trigger: Cancel button clicked
Precondition: None
System response: Close form
Failure path: None
Pseudocode:
```
PROCEDURE HandleCancel()
  BEGIN
    CLOSE form
  END
```

---

**SCREEN: SCR-03 — Main Form**
Source Module: `MainForm.vb`
Purpose: Primary tabbed interface for inventory and supplier management with company info display
Entry conditions: Database initialised; splash screen closed
Exit conditions: User closes main window (application exits)

**Data displayed:**

| Field | Source Entity / Attribute | Mode |
|---|---|---|
| Company Name | MyCompany.CompanyName | Read-only |
| Registration Number | MyCompany.CompanyRegistration | Read-only |
| Current Time | System clock (formatted) | Read-only |
| Inventory Grid | Inventory (all columns) | Read-only |
| Supplier Grid | Supplier (all columns) | Read-only |

**User actions:**

---

ACTION: Initialise Application
Trigger: Form load event
Precondition: None
System response: Check/create application folder and database; create schema if new
Failure path: Create missing folder and database on first run
Pseudocode:
```
PROCEDURE InitialiseApplication()
  BEGIN
    IF NOT DirectoryExists("C:\Account Basic") THEN
      CreateDirectory("C:\Account Basic")
    END IF
    IF NOT FileExists("C:\Account Basic\ACCOUNTBOOK.db") THEN
      CALL CreateDatabase()
    END IF
  END
```
References: (→ L3.RULE-6) (→ L5.OP-01)

---

ACTION: Load Company and Data
Trigger: Form shown event
Precondition: Database exists
System response: Check MyCompany count; if 0 show SCR-04; otherwise load company info and inventory grid; start timer
Failure path: Show company setup form if no company record
Pseudocode:
```
PROCEDURE LoadCompanyAndData()
  BEGIN
    recordCount := [Repository].count("MyCompany")
    IF recordCount = 0 THEN
      SHOW SCR-04
      RETURN
    END IF
    CALL LoadCompanyInfo()
    CALL LoadInventoryGrid()
    START Timer
  END
```
References: (→ L3.RULE-5) (→ L5.OP-02) (→ L5.OP-03)

---

ACTION: Open Add Inventory
Trigger: "Add Item" button clicked
Precondition: None
System response: Show SCR-08
Failure path: None
Pseudocode:
```
PROCEDURE OpenAddInventory()
  BEGIN
    SHOW SCR-08
  END
```

---

ACTION: Open Update Inventory
Trigger: "Update Item" button clicked
Precondition: None
System response: Show SCR-09
Failure path: None
Pseudocode:
```
PROCEDURE OpenUpdateInventory()
  BEGIN
    SHOW SCR-09
  END
```

---

ACTION: Open Delete Inventory
Trigger: "Delete Item" button clicked
Precondition: None
System response: Show SCR-10
Failure path: None
Pseudocode:
```
PROCEDURE OpenDeleteInventory()
  BEGIN
    SHOW SCR-10
  END
```

---

ACTION: Open Add Supplier
Trigger: "Add Supplier" button clicked
Precondition: None
System response: Show SCR-11
Failure path: None
Pseudocode:
```
PROCEDURE OpenAddSupplier()
  BEGIN
    SHOW SCR-11
  END
```

---

ACTION: Open Update Supplier
Trigger: "Update Supplier" button clicked
Precondition: None
System response: Show SCR-12
Failure path: None
Pseudocode:
```
PROCEDURE OpenUpdateSupplier()
  BEGIN
    SHOW SCR-12
  END
```

---

ACTION: Open Delete Supplier
Trigger: "Delete Supplier" button clicked
Precondition: None
System response: Show SCR-13
Failure path: None
Pseudocode:
```
PROCEDURE OpenDeleteSupplier()
  BEGIN
    SHOW SCR-13
  END
```

---

ACTION: Open Company Details
Trigger: "Company Details" button clicked
Precondition: None
System response: Show SCR-04
Failure path: None
Pseudocode:
```
PROCEDURE OpenCompanyDetails()
  BEGIN
    SHOW SCR-04
  END
```

---

ACTION: Load Supplier Grid
Trigger: Supplier tab selected
Precondition: Supplier table exists
System response: Query all supplier records and populate data grid
Failure path: Show empty grid on error
Pseudocode:
```
PROCEDURE LoadSupplierGrid()
  BEGIN
    results := [Repository].findAll("Supplier")
    BIND results TO SupplierGrid.DataSource
  END
```
References: (→ L5.OP-04)

---

ACTION: Update Time Display
Trigger: Timer tick (periodic)
Precondition: Timer running
System response: Format current time and display in status field
Failure path: None
Pseudocode:
```
PROCEDURE UpdateTimeDisplay()
  BEGIN
    currentTime := NOW()
    displayText := FORMAT(currentTime, "dd / MMMM / yyyy h:mm:ss tt")
    TimeStatusField := displayText
  END
```

---

**SCREEN: SCR-04 — Company Setup**
Source Module: `DataForm/DatabaseMake.vb`
Purpose: Configure company profile — name, registration, address, tax, currency
Entry conditions: First-run setup or "Company Details" button from SCR-03
Exit conditions: Save completed or form closed

**Data displayed:**

| Field | Source Entity / Attribute | Mode |
|---|---|---|
| Company Name | User input → MyCompany.CompanyName | Editable |
| Registration | User input → MyCompany.CompanyRegistration | Editable |
| Address | User input → MyCompany.CompanyAddress | Editable |
| Telephone | User input → MyCompany.CompanyTelephone | Editable |
| Tax Rate | User input → MyCompany.Tax | Editable |
| Currency | Dropdown (RM, USD) → MyCompany.Currency | Editable |
| Auto DB Name | Auto-generated → MyCompany.MyCompany_Id | Read-only |

**User actions:**

---

ACTION: Auto-Generate Database Name
Trigger: Company name text changed
Precondition: Text entered in company name field
System response: Generate "SLite_" + first word of company name
Failure path: None
Pseudocode:
```
PROCEDURE AutoGenerateDbName(companyName: Text)
  BEGIN
    firstWord := SPLIT(companyName, " ")[0]
    autoName := "SLite_" + firstWord
    AutoDbNameField := autoName
  END
```
References: (→ L3.RULE-3)

---

ACTION: Save Company Details
Trigger: Save button clicked
Precondition: All fields populated
System response: Insert company record into MyCompany table; show success message
Failure path: Show error message on insertion failure
Pseudocode:
```
PROCEDURE SaveCompanyDetails()
  BEGIN
    [Repository].create("MyCompany", {
      MyCompany_Id: AutoDbNameField,
      CompanyName: CompanyNameField,
      CompanyRegistration: RegistrationField,
      CompanyAddress: AddressField,
      CompanyTelephone: TelephoneField,
      Tax: TaxField,
      Currency: CurrencyField
    })
    SHOW "Task Completed. You can now close this window to continue"
  END
```
References: (→ L3.RULE-3) (→ L5.OP-05)

---

**SCREEN: SCR-05 — Add User**
Source Module: `AddUserForm/AddUser.vb`
Purpose: Create new user account with login credentials
Entry conditions: "Add User" button clicked from SCR-03
Exit conditions: User saved or form closed

**Data displayed:**

| Field | Source Entity / Attribute | Mode |
|---|---|---|
| Username | User input → Security.Log_Id | Editable |
| Full Name | User input → Security.Name | Editable |
| Password | User input → Security.Password | Editable |

**User actions:**

---

ACTION: Add New User
Trigger: "Add User" button clicked
Precondition: Username, full name, and password entered
System response: Insert credentials into Security table; show success; clear fields
Failure path: Error suppressed — success message shown regardless
Pseudocode:
```
PROCEDURE AddNewUser()
  BEGIN
    [Repository].create("Security", {
      Log_Id: UsernameField,
      Name: FullNameField,
      Password: PasswordField
    })
    SHOW "Success added"
    CLEAR ALL FIELDS
  END
```
References: (→ L3.RULE-9) (→ L5.OP-06)

---

**SCREEN: SCR-06 — Update User**
Source Module: `AddUserForm/UpdateUser.vb`
Purpose: Update existing user credentials
Entry conditions: "Update User" button clicked
Exit conditions: Not implemented

**Data displayed:** [Not implemented in codebase]

**User actions:** [Not implemented in codebase]

---

**SCREEN: SCR-07 — Delete User**
Source Module: `AddUserForm/DeleteUser.vb`
Purpose: Delete user account
Entry conditions: "Delete User" button clicked
Exit conditions: Not implemented

**Data displayed:** [Not implemented in codebase]

**User actions:** [Not implemented in codebase]

---

**SCREEN: SCR-08 — Add Inventory Item**
Source Module: `Datagrid_EventForm_Inventory/Add_Inventory.vb`
Purpose: Add new inventory item with supplier association
Entry conditions: "Add Item" button clicked from SCR-03 inventory tab
Exit conditions: Item saved or form closed

**Data displayed:**

| Field | Source Entity / Attribute | Mode |
|---|---|---|
| Item ID | Auto-generated → Inventory.Item_Id | Read-only |
| Item Code | User input → Inventory.Code | Editable |
| Product Name | User input → Inventory.ProductName | Editable |
| Supplier | Dropdown (from Supplier table) | Editable |
| Company ID | Auto-populated → Inventory.Company_Id | Read-only |
| Address | Auto-populated from Supplier.CompanyAddress | Read-only |
| Telephone | Auto-populated from Supplier.CompanyTelephone | Read-only |
| Quantity | User input → Inventory.Quantity | Editable |
| Unit Price | User input → Inventory.UnitPrice | Editable |
| Tax | User input → Inventory.UnitTax | Editable |

**User actions:**

---

ACTION: Load Supplier List
Trigger: Form load event
Precondition: Supplier table exists
System response: Query all suppliers and populate dropdown
Failure path: Show empty dropdown on error
Pseudocode:
```
PROCEDURE LoadSupplierList()
  BEGIN
    suppliers := [Repository].findAll("Supplier")
    SupplierDropdown.DataSource := suppliers
    SupplierDropdown.DisplayMember := "CompanyName"
    SupplierDropdown.ValueMember := "Company_Id"
  END
```
References: (→ L5.OP-04)

---

ACTION: Select Supplier
Trigger: Supplier dropdown selection changed
Precondition: Supplier selected
System response: Query supplier details and populate address, telephone, company ID fields
Failure path: Leave fields empty on error
Pseudocode:
```
PROCEDURE SelectSupplier(selectedName: Text)
  BEGIN
    details := [Repository].findByField("Supplier", "CompanyName", selectedName)
    CompanyIdField := details.Company_Id
    AddressField := details.CompanyAddress
    TelephoneField := details.CompanyTelephone
  END
```
References: (→ L3.RULE-4) (→ L5.OP-14)

---

ACTION: Auto-Generate Item ID
Trigger: Product name text changed
Precondition: Product name and supplier populated
System response: Generate item ID from supplier prefix and product prefix
Failure path: None
Pseudocode:
```
PROCEDURE AutoGenerateItemId()
  BEGIN
    productWord := SPLIT(ProductNameField, " ")[0]
    supplierWord := SPLIT(SupplierDropdown.Text, " ")[0]
    ItemIdField := supplierWord + "_" + productWord
  END
```
References: (→ L3.RULE-2)

---

ACTION: Save Inventory Item
Trigger: "Add" button clicked
Precondition: All fields populated
System response: Insert inventory record; show success; clear fields; refresh parent grid
Failure path: Error suppressed — success message shown regardless
Pseudocode:
```
PROCEDURE SaveInventoryItem()
  BEGIN
    [Repository].create("Inventory", {
      Item_Id: ItemIdField,
      Code: ItemCodeField,
      ProductName: ProductNameField,
      Company_Id: CompanyIdField,
      Quantity: QuantityField,
      UnitPrice: UnitPriceField,
      UnitTax: TaxField
    })
    SHOW "Success added"
    CLEAR ALL FIELDS
    CALL ParentForm.RefreshInventoryGrid()
  END
```
References: (→ L3.RULE-9) (→ L3.RULE-10) (→ L5.OP-07)

---

**SCREEN: SCR-09 — Update Inventory Item**
Source Module: `Datagrid_EventForm_Inventory/UpdateItemView.vb`
Purpose: Search and select inventory items for update
Entry conditions: "Update Item" button clicked from SCR-03
Exit conditions: Form closed

**Data displayed:**

| Field | Source Entity / Attribute | Mode |
|---|---|---|
| Item Code Search | User input | Editable |
| Product Name Search | User input | Editable |
| Inventory Grid | Inventory (filtered results) | Read-only |
| Edit Fields | Populated from selected grid row | Editable after selection |

**User actions:**

---

ACTION: Search by Item Code
Trigger: Item code search box text changed
Precondition: Text entered
System response: Query inventory by Code LIKE pattern; populate grid
Failure path: Show error message on query error
Pseudocode:
```
PROCEDURE SearchByItemCode(searchText: Text)
  BEGIN
    results := [Repository].findWhere("Inventory", "Code LIKE '%" + searchText + "%'")
    BIND results TO Grid.DataSource
  END
```
References: (→ L3.RULE-8) (→ L5.OP-08)

---

ACTION: Search by Product Name
Trigger: Product name search box text changed
Precondition: Text entered
System response: Query inventory by ProductName LIKE pattern; populate grid
Failure path: Show error message on query error
Pseudocode:
```
PROCEDURE SearchByProductName(searchText: Text)
  BEGIN
    results := [Repository].findWhere("Inventory", "ProductName LIKE '%" + searchText + "%'")
    BIND results TO Grid.DataSource
  END
```
References: (→ L3.RULE-8) (→ L5.OP-09)

---

ACTION: Select Item for Update
Trigger: "Select" button clicked in grid row
Precondition: Valid row selected
System response: Populate edit fields from selected row data
Failure path: Silently fail if selection error
Pseudocode:
```
PROCEDURE SelectItemForUpdate(rowIndex: Integer)
  BEGIN
    row := Grid.Rows[rowIndex]
    ItemIdField := row.Cells[3].Value
    ItemCodeField := row.Cells[0].Value
    ProductNameField := row.Cells[1].Value
    CompanyIdField := row.Cells[2].Value
    QuantityField := row.Cells[4].Value
    UnitPriceField := row.Cells[5].Value
    TaxField := row.Cells[6].Value
  END
```

---

**SCREEN: SCR-10 — Delete Inventory Item**
Source Module: `Datagrid_EventForm_Inventory/DeleteItemView.vb`
Purpose: Search and delete inventory items with confirmation
Entry conditions: "Delete Item" button clicked from SCR-03
Exit conditions: Form closed

**Data displayed:**

| Field | Source Entity / Attribute | Mode |
|---|---|---|
| Item Code Search | User input | Editable |
| Product Name Search | User input | Editable |
| Inventory Grid | Inventory (filtered results) | Read-only |
| Delete Fields | Populated from selected grid row | Read-only |

**User actions:**

---

ACTION: Search by Item Code
Trigger: Item code search box text changed
Precondition: Text entered (loads all if empty)
System response: Query inventory by Code LIKE pattern or load all; populate grid
Failure path: Show error message on query error
Pseudocode:
```
PROCEDURE SearchByItemCode(searchText: Text)
  BEGIN
    IF searchText IS EMPTY THEN
      results := [Repository].findAll("Inventory")
    ELSE
      results := [Repository].findWhere("Inventory", "Code LIKE '%" + searchText + "%'")
    END IF
    BIND results TO Grid.DataSource
  END
```
References: (→ L3.RULE-8) (→ L5.OP-03)

---

ACTION: Delete Inventory Item
Trigger: Delete button clicked
Precondition: Item selected in grid
System response: Show confirmation dialog; if confirmed, delete record by Code; refresh grid
Failure path: Do not delete if user cancels
Pseudocode:
```
PROCEDURE DeleteInventoryItem()
  BEGIN
    itemCode := ItemCodeField
    IF CONFIRM("Do you want to delete This Item?: " + itemCode) = NO THEN
      RETURN
    END IF
    [Repository].delete("Inventory", "Code", itemCode)
    REFRESH Grid
  END
```
References: (→ L3.RULE-7) (→ L5.OP-10)

---

**SCREEN: SCR-11 — Add Supplier**
Source Module: `Datagrid_EventForm_Supplier/Add_Supplier.vb`
Purpose: Add new supplier record with auto-generated identifier
Entry conditions: "Add Supplier" button clicked from SCR-03 supplier tab
Exit conditions: Supplier saved or form closed

**Data displayed:**

| Field | Source Entity / Attribute | Mode |
|---|---|---|
| Company ID | Auto-generated → Supplier.Company_Id | Read-only |
| Company Name | User input → Supplier.CompanyName | Editable |
| Registration | User input → Supplier.Registration | Editable |
| Address | User input → Supplier.CompanyAddress | Editable |
| Telephone | User input → Supplier.CompanyTelephone | Editable |
| Cash Flow | User input → Supplier.CashFLOW | Editable |

**User actions:**

---

ACTION: Auto-Generate Company ID
Trigger: Company name text changed
Precondition: Text entered
System response: Generate "SLite_" + first word of company name
Failure path: None
Pseudocode:
```
PROCEDURE AutoGenerateCompanyId(companyName: Text)
  BEGIN
    firstWord := SPLIT(companyName, " ")[0]
    CompanyIdField := "SLite_" + firstWord
  END
```
References: (→ L3.RULE-1)

---

ACTION: Save Supplier
Trigger: Save button clicked
Precondition: All fields populated
System response: Insert supplier record; show success message
Failure path: Show "Error entering Supplier Data" on exception
Pseudocode:
```
PROCEDURE SaveSupplier()
  BEGIN
    [Repository].create("Supplier", {
      Company_Id: CompanyIdField,
      Registration: RegistrationField,
      CompanyName: CompanyNameField,
      CompanyAddress: AddressField,
      CompanyTelephone: TelephoneField,
      CashFLOW: CashFlowField
    })
    SHOW "Task Completed. You can now close this window to continue"
  END
```
References: (→ L5.OP-11)

---

**SCREEN: SCR-12 — Update Supplier**
Source Module: `Datagrid_EventForm_Supplier/UpdateSupplierView.vb`
Purpose: Search and select supplier records for update
Entry conditions: "Update Supplier" button clicked from SCR-03
Exit conditions: Form closed

**Data displayed:**

| Field | Source Entity / Attribute | Mode |
|---|---|---|
| Company Name Search | User input | Editable |
| Supplier Grid | Supplier (filtered results) | Read-only |
| Edit Fields | Populated from selected grid row | Editable after selection |

**User actions:**

---

ACTION: Search by Company Name
Trigger: Search text box text changed
Precondition: Text entered
System response: Query suppliers by CompanyName LIKE pattern; populate grid
Failure path: Show error message on query error
Pseudocode:
```
PROCEDURE SearchByCompanyName(searchText: Text)
  BEGIN
    results := [Repository].findWhere("Supplier", "CompanyName LIKE '%" + searchText + "%'")
    BIND results TO Grid.DataSource
  END
```
References: (→ L3.RULE-8) (→ L5.OP-12)

---

ACTION: Select Supplier for Update
Trigger: "Select" button clicked in grid row
Precondition: Valid row selected
System response: Populate edit fields from selected row data
Failure path: Silently fail if selection error
Pseudocode:
```
PROCEDURE SelectSupplierForUpdate(rowIndex: Integer)
  BEGIN
    row := Grid.Rows[rowIndex]
    CompanyIdField := row.Cells[0].Value
    RegistrationField := row.Cells[1].Value
    CompanyNameField := row.Cells[2].Value
    AddressField := row.Cells[3].Value
    TelephoneField := row.Cells[4].Value
    CashFlowField := row.Cells[5].Value
  END
```

---

**SCREEN: SCR-13 — Delete Supplier**
Source Module: `Datagrid_EventForm_Supplier/DeleteSupplierView.vb`
Purpose: Search and delete supplier records with confirmation
Entry conditions: "Delete Supplier" button clicked from SCR-03
Exit conditions: Form closed

**Data displayed:**

| Field | Source Entity / Attribute | Mode |
|---|---|---|
| Company Name Search | User input | Editable |
| Supplier Grid | Supplier (filtered results) | Read-only |
| Delete Fields | Populated from selected grid row | Read-only |

**User actions:**

---

ACTION: Search by Company Name
Trigger: Search text box text changed
Precondition: Text entered
System response: Query suppliers by CompanyName LIKE pattern; populate grid
Failure path: Show error message on query error
Pseudocode:
```
PROCEDURE SearchByCompanyName(searchText: Text)
  BEGIN
    results := [Repository].findWhere("Supplier", "CompanyName LIKE '%" + searchText + "%'")
    BIND results TO Grid.DataSource
  END
```
References: (→ L3.RULE-8) (→ L5.OP-12)

---

ACTION: Delete Supplier
Trigger: Delete button clicked
Precondition: Supplier selected in grid
System response: Show confirmation dialog; if confirmed, delete record by CompanyName; refresh grid
Failure path: Do not delete if user cancels; suppress errors
Pseudocode:
```
PROCEDURE DeleteSupplier()
  BEGIN
    companyName := CompanyNameField
    IF CONFIRM("Do you want to delete This Item?: " + companyName) = NO THEN
      RETURN
    END IF
    [Repository].delete("Supplier", "CompanyName", companyName)
    REFRESH Grid
  END
```
References: (→ L3.RULE-7) (→ L5.OP-13)

---

**SCREEN: SCR-14 — POS Main (Stub)**
Source Module: `Main.vb` (Point Of Sales Simple project)
Purpose: Point of Sales transaction main interface (stub — not implemented)
Entry conditions: POS application launch
Exit conditions: Close button clicked

**Data displayed:** [Not implemented in codebase]

**User actions:**

---

ACTION: Close Application
Trigger: Close button clicked
Precondition: None
System response: Close window
Failure path: None
Pseudocode:
```
PROCEDURE CloseApplication()
  BEGIN
    CLOSE window
  END
```

---

### 4.3 Navigation Graph

```
[SCR-01 Splash] --[auto-close]--> [SCR-03 Main Form]
[SCR-03 Main Form] --[first-run, no company]--> [SCR-04 Company Setup]
[SCR-04 Company Setup] --[save/close]--> [SCR-03 Main Form]
[SCR-03 Main Form] --[Company Details btn]--> [SCR-04 Company Setup]
[SCR-03 Main Form] --[Add Item btn]--> [SCR-08 Add Inventory]
[SCR-03 Main Form] --[Update Item btn]--> [SCR-09 Update Inventory]
[SCR-03 Main Form] --[Delete Item btn]--> [SCR-10 Delete Inventory]
[SCR-03 Main Form] --[Add Supplier btn]--> [SCR-11 Add Supplier]
[SCR-03 Main Form] --[Update Supplier btn]--> [SCR-12 Update Supplier]
[SCR-03 Main Form] --[Delete Supplier btn]--> [SCR-13 Delete Supplier]
[SCR-03 Main Form] --[Add User btn]--> [SCR-05 Add User]
[SCR-03 Main Form] --[Update User btn]--> [SCR-06 Update User (stub)]
[SCR-03 Main Form] --[Delete User btn]--> [SCR-07 Delete User (stub)]
[SCR-08 Add Inventory] --[save/close]--> [SCR-03 Main Form]
[SCR-09 Update Inventory] --[close]--> [SCR-03 Main Form]
[SCR-10 Delete Inventory] --[delete/close]--> [SCR-03 Main Form]
[SCR-11 Add Supplier] --[save/close]--> [SCR-03 Main Form]
[SCR-12 Update Supplier] --[close]--> [SCR-03 Main Form]
[SCR-13 Delete Supplier] --[delete/close]--> [SCR-03 Main Form]
[SCR-05 Add User] --[save/close]--> [SCR-03 Main Form]
[SCR-02 Login (POS)] --[OK/Cancel]--> [SCR-14 POS Main (stub)]
```

---

## LAYER 5 — Service Operations Catalogue

> See [Appendix A — Layer Descriptions](#appendix-a--layer-descriptions) for guidance on what this layer covers and why it matters.

### 5.1 Operations Summary

| Op ID | Name | Type | Invoked From |
|---|---|---|---|
| OP-01 | InitialiseDatabase | COMMAND | (→ L4.SCR-03) |
| OP-02 | LoadCompanyInformation | QUERY | (→ L4.SCR-03) |
| OP-03 | LoadInventoryRecords | QUERY | (→ L4.SCR-03), (→ L4.SCR-09), (→ L4.SCR-10) |
| OP-04 | LoadSupplierRecords | QUERY | (→ L4.SCR-03), (→ L4.SCR-08), (→ L4.SCR-12), (→ L4.SCR-13) |
| OP-05 | SaveCompanyDetails | COMMAND | (→ L4.SCR-04) |
| OP-06 | CreateSecurityUser | COMMAND | (→ L4.SCR-05) |
| OP-07 | CreateInventoryItem | COMMAND | (→ L4.SCR-08) |
| OP-08 | SearchInventoryByCode | QUERY | (→ L4.SCR-09), (→ L4.SCR-10) |
| OP-09 | SearchInventoryByName | QUERY | (→ L4.SCR-09), (→ L4.SCR-10) |
| OP-10 | DeleteInventoryItem | COMMAND | (→ L4.SCR-10) |
| OP-11 | CreateSupplierRecord | COMMAND | (→ L4.SCR-11) |
| OP-12 | SearchSupplierByName | QUERY | (→ L4.SCR-12), (→ L4.SCR-13) |
| OP-13 | DeleteSupplierRecord | COMMAND | (→ L4.SCR-13) |
| OP-14 | LoadSupplierDetails | QUERY | (→ L4.SCR-08) |

### 5.2 Operation Records

---

**OPERATION: OP-01 — InitialiseDatabase**
Type: COMMAND — changes state
Description: Create application folder and database file with full schema if they do not exist
Invoked from: (→ L4.SCR-03, Initialise Application action)

**Inputs:**

| Parameter | Canonical Type | Required | Validation |
|---|---|---|---|
| folderPath | Text | Yes | Must be a writable file system path |
| databaseFile | Text | Yes | Must be a valid file name |

**Outputs:**

| Field | Canonical Type | Notes |
|---|---|---|
| success | Boolean | TRUE if folder and database exist or were created |

**Preconditions:**
- File system is accessible
- User has write permissions to the target path

**Postconditions:**
- Directory exists at folderPath
- Database file exists with all six tables created

**Error states:**

| Code | Condition | Recovery |
|---|---|---|
| FOLDER_CREATE_FAILED | Cannot create directory | User must manually create the directory or change path |
| DB_CREATE_FAILED | Cannot create database file | Delete corrupted file and retry |

**Pseudocode:**
```
PROCEDURE InitialiseDatabase(folderPath: Text, databaseFile: Text) RETURNS Boolean
  BEGIN
    IF NOT DirectoryExists(folderPath) THEN
      CreateDirectory(folderPath)
    END IF
    fullPath := COMBINE(folderPath, databaseFile)
    IF NOT FileExists(fullPath) THEN
      FOR EACH tableDef IN [Inventory, Supplier, Sales, Security, Management, MyCompany] DO
        [Repository].executeSchema(tableDef.createStatement)
      END FOR
    END IF
    RETURN TRUE
  END
```

References: (→ L2.Inventory) (→ L2.Supplier) (→ L2.Sales) (→ L2.Management) (→ L2.Security) (→ L2.MyCompany) (→ L3.RULE-6)

---

**OPERATION: OP-02 — LoadCompanyInformation**
Type: QUERY — reads state only
Description: Retrieve company name and registration from MyCompany table
Invoked from: (→ L4.SCR-03, Load Company and Data action)

**Inputs:**

| Parameter | Canonical Type | Required | Validation |
|---|---|---|---|
| (none) | — | — | — |

**Outputs:**

| Field | Canonical Type | Notes |
|---|---|---|
| companyName | Text | Company registered name |
| companyRegistration | Text | Registration or licence number |

**Preconditions:**
- Database exists
- MyCompany table has at least one record

**Postconditions:**
- Company information returned; database connection closed

**Error states:**

| Code | Condition | Recovery |
|---|---|---|
| DB_CONNECTION_FAILED | Cannot open database | Leave display fields empty |
| NO_COMPANY_DATA | No records in MyCompany | Display empty fields |

**Pseudocode:**
```
PROCEDURE LoadCompanyInformation() RETURNS {companyName: Text, companyRegistration: Text}
  BEGIN
    result := [Repository].findFirst("MyCompany", columns: ["CompanyName", "CompanyRegistration"])
    IF result IS Null THEN
      RAISE ERROR(NO_COMPANY_DATA, 'No company record found')
    END IF
    RETURN {companyName: result.CompanyName, companyRegistration: result.CompanyRegistration}
  END
```

References: (→ L2.MyCompany) (→ L3.RULE-5)

---

**OPERATION: OP-03 — LoadInventoryRecords**
Type: QUERY — reads state only
Description: Retrieve all inventory records, optionally filtered by code or product name
Invoked from: (→ L4.SCR-03), (→ L4.SCR-09), (→ L4.SCR-10)

**Inputs:**

| Parameter | Canonical Type | Required | Validation |
|---|---|---|---|
| filterType | Enumeration (CODE, NAME, NONE) | No | Must be valid filter type |
| filterValue | Text | No | Required if filterType specified |

**Outputs:**

| Field | Canonical Type | Notes |
|---|---|---|
| itemId | Text | Unique item identifier |
| code | Text | Product code |
| productName | Text | Product description |
| companyId | Text | Supplier company reference |
| quantity | Text | Stock quantity (stored as text) |
| unitPrice | Decimal | Price per unit |
| unitTax | Decimal | Tax per unit |

**Preconditions:**
- Database and Inventory table exist

**Postconditions:**
- Result set returned; database connection closed

**Error states:**

| Code | Condition | Recovery |
|---|---|---|
| DB_CONNECTION_FAILED | Cannot open database | Show empty grid |
| QUERY_FAILED | SQL execution error | Show error message and empty grid |

**Pseudocode:**
```
PROCEDURE LoadInventoryRecords(filterType: Enumeration, filterValue: Text) RETURNS ResultSet
  BEGIN
    IF filterType = CODE THEN
      results := [Repository].findWhere("Inventory", "Code LIKE '%" + filterValue + "%'")
    ELSE IF filterType = NAME THEN
      results := [Repository].findWhere("Inventory", "ProductName LIKE '%" + filterValue + "%'")
    ELSE
      results := [Repository].findAll("Inventory")
    END IF
    RETURN results
  END
```

References: (→ L2.Inventory) (→ L3.RULE-8)

---

**OPERATION: OP-04 — LoadSupplierRecords**
Type: QUERY — reads state only
Description: Retrieve all supplier records, optionally filtered by company name
Invoked from: (→ L4.SCR-03), (→ L4.SCR-08), (→ L4.SCR-12), (→ L4.SCR-13)

**Inputs:**

| Parameter | Canonical Type | Required | Validation |
|---|---|---|---|
| filterName | Text | No | Partial company name for LIKE search |

**Outputs:**

| Field | Canonical Type | Notes |
|---|---|---|
| companyId | Text | Supplier identifier |
| registration | Text | Registration number |
| companyName | Text | Company name |
| companyAddress | Text | Physical address |
| companyTelephone | Text | Contact phone |
| cashFlow | Decimal | Cash balance |

**Preconditions:**
- Database and Supplier table exist

**Postconditions:**
- Result set returned; database connection closed

**Error states:**

| Code | Condition | Recovery |
|---|---|---|
| DB_CONNECTION_FAILED | Cannot open database | Show empty grid |
| QUERY_FAILED | SQL execution error | Show error message and empty grid |

**Pseudocode:**
```
PROCEDURE LoadSupplierRecords(filterName: Text) RETURNS ResultSet
  BEGIN
    IF filterName IS NOT EMPTY THEN
      results := [Repository].findWhere("Supplier", "CompanyName LIKE '%" + filterName + "%'")
    ELSE
      results := [Repository].findAll("Supplier")
    END IF
    RETURN results
  END
```

References: (→ L2.Supplier) (→ L3.RULE-8)

---

**OPERATION: OP-05 — SaveCompanyDetails**
Type: COMMAND — changes state
Description: Insert company configuration record into MyCompany table
Invoked from: (→ L4.SCR-04, Save Company Details action)

**Inputs:**

| Parameter | Canonical Type | Required | Validation |
|---|---|---|---|
| companyId | Text | Yes | Auto-generated, non-empty |
| companyName | Text | Yes | Non-empty |
| companyRegistration | Text | Yes | Non-empty |
| companyAddress | Text | Yes | Non-empty |
| companyTelephone | Text | Yes | Non-empty |
| tax | Text | Yes | Numeric value |
| currency | Enumeration (RM, USD) | Yes | Valid currency code |

**Outputs:**

| Field | Canonical Type | Notes |
|---|---|---|
| rowsInserted | Integer | 0 or 1 |

**Preconditions:**
- Database and MyCompany table exist
- All required parameters provided

**Postconditions:**
- One record inserted into MyCompany

**Error states:**

| Code | Condition | Recovery |
|---|---|---|
| INSERT_FAILED | SQL INSERT fails (duplicate key) | Show "Error entering Supplier Data" |
| VALIDATION_ERROR | Required parameter is empty | Reject operation |

**Pseudocode:**
```
PROCEDURE SaveCompanyDetails(companyId: Text, companyName: Text, companyRegistration: Text, companyAddress: Text, companyTelephone: Text, tax: Text, currency: Text) RETURNS Integer
  BEGIN
    [Repository].create("MyCompany", {
      MyCompany_Id: companyId,
      CompanyName: companyName,
      CompanyRegistration: companyRegistration,
      CompanyAddress: companyAddress,
      CompanyTelephone: companyTelephone,
      Tax: tax,
      Currency: currency
    })
    RETURN 1
  END
```

References: (→ L2.MyCompany) (→ L3.RULE-3)

---

**OPERATION: OP-06 — CreateSecurityUser**
Type: COMMAND — changes state
Description: Insert new user credentials into Security table
Invoked from: (→ L4.SCR-05, Add New User action)

**Inputs:**

| Parameter | Canonical Type | Required | Validation |
|---|---|---|---|
| username | Text | Yes | Non-empty |
| fullName | Text | Yes | Non-empty |
| password | Text | Yes | Non-empty; [RISK: CRITICAL] stored as plaintext |

**Outputs:**

| Field | Canonical Type | Notes |
|---|---|---|
| rowsInserted | Integer | 0 or 1 |

**Preconditions:**
- Database and Security table exist

**Postconditions:**
- One record inserted into Security with plaintext password

**Error states:**

| Code | Condition | Recovery |
|---|---|---|
| INSERT_FAILED | SQL INSERT fails | Error suppressed; success message shown regardless |

**Pseudocode:**
```
PROCEDURE CreateSecurityUser(username: Text, fullName: Text, password: Text) RETURNS Integer
  BEGIN
    [Repository].create("Security", {
      Log_Id: username,
      Name: fullName,
      Password: password
    })
    RETURN 1
  END
```

References: (→ L2.Security) (→ L3.RULE-9)

---

**OPERATION: OP-07 — CreateInventoryItem**
Type: COMMAND — changes state
Description: Insert new inventory item record with supplier association
Invoked from: (→ L4.SCR-08, Save Inventory Item action)

**Inputs:**

| Parameter | Canonical Type | Required | Validation |
|---|---|---|---|
| itemId | Text | Yes | Auto-generated format |
| code | Text | Yes | Non-empty |
| productName | Text | Yes | Non-empty |
| companyId | Text | Yes | Must reference existing Supplier |
| quantity | Text | Yes | Numeric value |
| unitPrice | Decimal | Yes | Numeric value |
| unitTax | Decimal | Yes | Numeric value |

**Outputs:**

| Field | Canonical Type | Notes |
|---|---|---|
| rowsInserted | Integer | 0 or 1 |

**Preconditions:**
- Database and Inventory table exist
- Supplier with companyId exists

**Postconditions:**
- One record inserted into Inventory; parent grid refreshed

**Error states:**

| Code | Condition | Recovery |
|---|---|---|
| INSERT_FAILED | SQL INSERT fails (duplicate key) | Error suppressed; success message shown |
| SUPPLIER_NOT_FOUND | CompanyId does not exist | Insertion proceeds — no FK constraint |

**Pseudocode:**
```
PROCEDURE CreateInventoryItem(itemId: Text, code: Text, productName: Text, companyId: Text, quantity: Text, unitPrice: Decimal, unitTax: Decimal) RETURNS Integer
  BEGIN
    [Repository].create("Inventory", {
      Item_Id: itemId,
      Code: code,
      ProductName: productName,
      Company_Id: companyId,
      Quantity: quantity,
      UnitPrice: unitPrice,
      UnitTax: unitTax
    })
    RETURN 1
  END
```

References: (→ L2.Inventory) (→ L3.RULE-2) (→ L3.RULE-9)

---

**OPERATION: OP-08 — SearchInventoryByCode**
Type: QUERY — reads state only
Description: Search inventory items by product code using partial match
Invoked from: (→ L4.SCR-09), (→ L4.SCR-10)

**Inputs:**

| Parameter | Canonical Type | Required | Validation |
|---|---|---|---|
| codeFilter | Text | Yes | Partial code string |

**Outputs:**

| Field | Canonical Type | Notes |
|---|---|---|
| (result set) | ResultSet | Matching inventory records |

**Preconditions:**
- Database and Inventory table exist

**Postconditions:**
- Filtered result set returned

**Error states:**

| Code | Condition | Recovery |
|---|---|---|
| QUERY_FAILED | SQL execution error | Show error message; display empty grid |
| NO_MATCHES | Zero results | Display empty grid |

**Pseudocode:**
```
PROCEDURE SearchInventoryByCode(codeFilter: Text) RETURNS ResultSet
  BEGIN
    RETURN [Repository].findWhere("Inventory", "Code LIKE '%" + codeFilter + "%'")
  END
```

References: (→ L2.Inventory) (→ L3.RULE-8)

---

**OPERATION: OP-09 — SearchInventoryByName**
Type: QUERY — reads state only
Description: Search inventory items by product name using partial match
Invoked from: (→ L4.SCR-09), (→ L4.SCR-10)

**Inputs:**

| Parameter | Canonical Type | Required | Validation |
|---|---|---|---|
| nameFilter | Text | Yes | Partial product name |

**Outputs:**

| Field | Canonical Type | Notes |
|---|---|---|
| (result set) | ResultSet | Matching inventory records |

**Preconditions:**
- Database and Inventory table exist

**Postconditions:**
- Filtered result set returned

**Error states:**

| Code | Condition | Recovery |
|---|---|---|
| QUERY_FAILED | SQL execution error | Show error message; display empty grid |
| NO_MATCHES | Zero results | Display empty grid |

**Pseudocode:**
```
PROCEDURE SearchInventoryByName(nameFilter: Text) RETURNS ResultSet
  BEGIN
    RETURN [Repository].findWhere("Inventory", "ProductName LIKE '%" + nameFilter + "%'")
  END
```

References: (→ L2.Inventory) (→ L3.RULE-8)

---

**OPERATION: OP-10 — DeleteInventoryItem**
Type: COMMAND — changes state
Description: Delete inventory item record by product code after user confirmation
Invoked from: (→ L4.SCR-10, Delete Inventory Item action)

**Inputs:**

| Parameter | Canonical Type | Required | Validation |
|---|---|---|---|
| code | Text | Yes | Non-empty; must match existing record |

**Outputs:**

| Field | Canonical Type | Notes |
|---|---|---|
| rowsDeleted | Integer | 0 or 1 |

**Preconditions:**
- User confirmed deletion
- Database and Inventory table exist

**Postconditions:**
- Record with matching Code deleted from Inventory

**Error states:**

| Code | Condition | Recovery |
|---|---|---|
| USER_CANCELLED | User selected No on confirmation | No deletion; return |
| DELETE_FAILED | SQL DELETE fails | Show error message |
| RECORD_NOT_FOUND | Code does not exist | DELETE executes with zero rows |

**Pseudocode:**
```
PROCEDURE DeleteInventoryItem(code: Text) RETURNS Integer
  PRECONDITION: User confirmed deletion
  BEGIN
    rowCount := [Repository].delete("Inventory", "Code", code)
    RETURN rowCount
  END
```

References: (→ L2.Inventory) (→ L3.RULE-7)

---

**OPERATION: OP-11 — CreateSupplierRecord**
Type: COMMAND — changes state
Description: Insert new supplier record with all company details
Invoked from: (→ L4.SCR-11, Save Supplier action)

**Inputs:**

| Parameter | Canonical Type | Required | Validation |
|---|---|---|---|
| companyId | Text | Yes | Auto-generated |
| registration | Text | Yes | Non-empty |
| companyName | Text | Yes | Non-empty |
| companyAddress | Text | Yes | Non-empty |
| companyTelephone | Text | Yes | Non-empty |
| cashFlow | Decimal | Yes | Numeric value |

**Outputs:**

| Field | Canonical Type | Notes |
|---|---|---|
| rowsInserted | Integer | 0 or 1 |

**Preconditions:**
- Database and Supplier table exist

**Postconditions:**
- One record inserted into Supplier

**Error states:**

| Code | Condition | Recovery |
|---|---|---|
| INSERT_FAILED | SQL INSERT fails (duplicate key) | Show "Error entering Supplier Data" |

**Pseudocode:**
```
PROCEDURE CreateSupplierRecord(companyId: Text, registration: Text, companyName: Text, companyAddress: Text, companyTelephone: Text, cashFlow: Decimal) RETURNS Integer
  BEGIN
    [Repository].create("Supplier", {
      Company_Id: companyId,
      Registration: registration,
      CompanyName: companyName,
      CompanyAddress: companyAddress,
      CompanyTelephone: companyTelephone,
      CashFLOW: cashFlow
    })
    RETURN 1
  END
```

References: (→ L2.Supplier) (→ L3.RULE-1)

---

**OPERATION: OP-12 — SearchSupplierByName**
Type: QUERY — reads state only
Description: Search supplier records by company name using partial match
Invoked from: (→ L4.SCR-12), (→ L4.SCR-13)

**Inputs:**

| Parameter | Canonical Type | Required | Validation |
|---|---|---|---|
| nameFilter | Text | Yes | Partial company name |

**Outputs:**

| Field | Canonical Type | Notes |
|---|---|---|
| (result set) | ResultSet | Matching supplier records |

**Preconditions:**
- Database and Supplier table exist

**Postconditions:**
- Filtered result set returned

**Error states:**

| Code | Condition | Recovery |
|---|---|---|
| QUERY_FAILED | SQL execution error | Show error; display empty grid |

**Pseudocode:**
```
PROCEDURE SearchSupplierByName(nameFilter: Text) RETURNS ResultSet
  BEGIN
    RETURN [Repository].findWhere("Supplier", "CompanyName LIKE '%" + nameFilter + "%'")
  END
```

References: (→ L2.Supplier) (→ L3.RULE-8)

---

**OPERATION: OP-13 — DeleteSupplierRecord**
Type: COMMAND — changes state
Description: Delete supplier record by company name after user confirmation
Invoked from: (→ L4.SCR-13, Delete Supplier action)

**Inputs:**

| Parameter | Canonical Type | Required | Validation |
|---|---|---|---|
| companyName | Text | Yes | Non-empty; must match existing record |

**Outputs:**

| Field | Canonical Type | Notes |
|---|---|---|
| rowsDeleted | Integer | 0 or 1 |

**Preconditions:**
- User confirmed deletion

**Postconditions:**
- Record with matching CompanyName deleted from Supplier

**Error states:**

| Code | Condition | Recovery |
|---|---|---|
| USER_CANCELLED | User selected No | No deletion |
| DELETE_FAILED | SQL DELETE fails | Error suppressed |

**Pseudocode:**
```
PROCEDURE DeleteSupplierRecord(companyName: Text) RETURNS Integer
  PRECONDITION: User confirmed deletion
  BEGIN
    rowCount := [Repository].delete("Supplier", "CompanyName", companyName)
    RETURN rowCount
  END
```

References: (→ L2.Supplier) (→ L3.RULE-7)

---

**OPERATION: OP-14 — LoadSupplierDetails**
Type: QUERY — reads state only
Description: Retrieve supplier details by company name for inventory form population
Invoked from: (→ L4.SCR-08, Select Supplier action)

**Inputs:**

| Parameter | Canonical Type | Required | Validation |
|---|---|---|---|
| companyName | Text | Yes | Must match existing supplier |

**Outputs:**

| Field | Canonical Type | Notes |
|---|---|---|
| companyId | Text | Supplier identifier |
| companyAddress | Text | Physical address |
| companyTelephone | Text | Contact number |

**Preconditions:**
- Supplier with matching name exists

**Postconditions:**
- Supplier details returned

**Error states:**

| Code | Condition | Recovery |
|---|---|---|
| SUPPLIER_NOT_FOUND | Name does not match | Leave fields empty |

**Pseudocode:**
```
PROCEDURE LoadSupplierDetails(companyName: Text) RETURNS {companyId: Text, companyAddress: Text, companyTelephone: Text}
  BEGIN
    result := [Repository].findByField("Supplier", "CompanyName", companyName)
    IF result IS Null THEN
      RAISE ERROR(SUPPLIER_NOT_FOUND, 'No supplier found')
    END IF
    RETURN {companyId: result.Company_Id, companyAddress: result.CompanyAddress, companyTelephone: result.CompanyTelephone}
  END
```

References: (→ L2.Supplier) (→ L3.RULE-4)

---

## LAYER 6 — Security & Access Control Document

> See [Appendix A — Layer Descriptions](#appendix-a--layer-descriptions) for guidance on what this layer covers and why it matters.

### 6.1 Role Definitions

| Role | Description | Capabilities |
|---|---|---|
| AUTHENTICATED_USER (implied) | Single implied role — no role-based access control exists | Full access to all operations; no permission distinctions |

No explicit roles, permissions, or access levels are defined in the codebase. The Accounting Basic application has no login requirement — all operations are available immediately upon launch. The POS Login form is a stub with no authentication logic. The Management table has a free-text Duty field that could represent a role but is not used for access control.

### 6.2 Access Control Matrix

| Operation (→ L5) | AUTHENTICATED_USER | Unauthenticated |
|---|---|---|
| OP-01 InitialiseDatabase | ALLOW | ALLOW |
| OP-02 LoadCompanyInformation | ALLOW | ALLOW |
| OP-03 LoadInventoryRecords | ALLOW | ALLOW |
| OP-04 LoadSupplierRecords | ALLOW | ALLOW |
| OP-05 SaveCompanyDetails | ALLOW | ALLOW |
| OP-06 CreateSecurityUser | ALLOW | ALLOW |
| OP-07 CreateInventoryItem | ALLOW | ALLOW |
| OP-08 SearchInventoryByCode | ALLOW | ALLOW |
| OP-09 SearchInventoryByName | ALLOW | ALLOW |
| OP-10 DeleteInventoryItem | ALLOW | ALLOW |
| OP-11 CreateSupplierRecord | ALLOW | ALLOW |
| OP-12 SearchSupplierByName | ALLOW | ALLOW |
| OP-13 DeleteSupplierRecord | ALLOW | ALLOW |
| OP-14 LoadSupplierDetails | ALLOW | ALLOW |

[RISK: CRITICAL] — No access control exists. All operations are available to any user without authentication. The Security table stores credentials but they are never checked.

### 6.3 Authentication & Session Flow

**Authentication:**
```
PROCEDURE Authenticate(username: Text, credential: Text) RETURNS Session
  BEGIN
    -- [Not implemented in codebase]
    -- The Security table stores credentials but no authentication
    -- procedure reads or verifies them.
    -- The POS Login form has TODO comments for custom authentication
    -- but contains no implementation.
    RAISE ERROR(NOT_IMPLEMENTED, 'Authentication not implemented')
  END
```

**Session validation:**
```
PROCEDURE ValidateSession(token: Text) RETURNS Identity
  BEGIN
    -- [Not implemented in codebase]
    -- No session management exists. The application has no concept
    -- of sessions, tokens, or session expiry.
    RAISE ERROR(NOT_IMPLEMENTED, 'Session validation not implemented')
  END
```

**Authorisation check:**
```
PROCEDURE Authorise(identity: Identity, operation: Text) RETURNS Void
  BEGIN
    -- [Not implemented in codebase]
    -- No authorisation checks exist anywhere in the codebase.
    -- All operations are unconditionally available.
    -- ALLOW ALL (implicit)
  END
```

### 6.4 Security Risk Register

| # | Risk Name | Severity | Location | Finding | Remediation |
|---|---|---|---|---|---|
| SEC-1 | SQL injection — user creation | [RISK: CRITICAL] | `AddUser.vb` → Button_adduser_Click | String concatenation used to build INSERT INTO Security statement with user-supplied username, name, and password values | Use parameterised queries for all SQL statements |
| SEC-2 | SQL injection — inventory creation | [RISK: CRITICAL] | `Add_Inventory.vb` → Button1_Click | String concatenation used to build INSERT INTO Inventory statement with user-supplied values | Use parameterised queries for all SQL statements |
| SEC-3 | SQL injection — supplier creation | [RISK: CRITICAL] | `Add_Supplier.vb` → Button1_Click | String concatenation used to build INSERT INTO Supplier statement with user-supplied values | Use parameterised queries for all SQL statements |
| SEC-4 | SQL injection — company setup | [RISK: CRITICAL] | `DatabaseMake.vb` → Save_Detail_Button_Click | String concatenation used to build INSERT INTO MyCompany statement with user-supplied values | Use parameterised queries for all SQL statements |
| SEC-5 | SQL injection — inventory search | [RISK: CRITICAL] | `UpdateItemView.vb` → search handlers | String concatenation used to build SELECT WHERE LIKE with user-supplied search text | Use parameterised queries with LIKE parameter binding |
| SEC-6 | SQL injection — inventory delete search | [RISK: CRITICAL] | `DeleteItemView.vb` → search handlers | String concatenation used to build SELECT WHERE LIKE with user-supplied search text | Use parameterised queries with LIKE parameter binding |
| SEC-7 | SQL injection — supplier search (update) | [RISK: CRITICAL] | `UpdateSupplierView.vb` → search handler | String concatenation used to build SELECT WHERE LIKE with user-supplied search text | Use parameterised queries with LIKE parameter binding |
| SEC-8 | SQL injection — supplier search (delete) | [RISK: CRITICAL] | `DeleteSupplierView.vb` → search handler | String concatenation used to build SELECT WHERE LIKE with user-supplied search text | Use parameterised queries with LIKE parameter binding |
| SEC-9 | SQL injection — supplier detail lookup | [RISK: CRITICAL] | `Add_Inventory.vb` → combo selection handler | String concatenation used to build SELECT WHERE with combo box text | Use parameterised queries |
| SEC-10 | Plaintext password storage | [RISK: CRITICAL] | `Initiate.vb` → Security table schema; `AddUser.vb` → insert | Passwords stored as plaintext NCHAR in Security table; no hashing, salting, or encryption | Implement password hashing using bcrypt or Argon2 |
| SEC-11 | No authentication required | [RISK: CRITICAL] | Application-wide | No login required for Accounting Basic; POS login is a stub | Implement authentication flow; require login before accessing operations |
| SEC-12 | No authorisation checks | [RISK: CRITICAL] | Application-wide | All operations available to any user without permission checks | Implement role-based access control tied to Management.Duty and Security tables |
| SEC-13 | Hardcoded database path | [RISK: HIGH] | `MainForm.vb`; multiple forms | Database path `C:\Account Basic\ACCOUNTBOOK.db` hardcoded in source | Externalise to configuration; use application data folder |
| SEC-14 | No input validation | [RISK: HIGH] | All insert forms | User input inserted directly into database without type or format validation | Add input validation at form level before database operations |
| SEC-15 | Error messages suppressed | [RISK: MEDIUM] | `AddUser.vb`, `Add_Inventory.vb` | Try-catch blocks suppress errors; success message shown regardless of outcome | Log errors; display accurate status to user |

### 6.5 Sensitive Data Inventory

| Field | Entity | Sensitivity | Current Handling | Required Handling |
|---|---|---|---|---|
| Password | Security | Credential | Plaintext storage; no encryption | Hashed with bcrypt/Argon2; salted; never stored in plaintext |
| Name (login name) | Security | PII | Plaintext storage | Acceptable as plaintext; add audit trail for login events |
| CompanyRegistration | MyCompany | Financial | Plaintext storage | Acceptable as plaintext; restrict read access to authorised roles |
| CompanyAddress | MyCompany | PII | Plaintext storage | Acceptable as plaintext; restrict display to authorised screens |
| CompanyTelephone | MyCompany / Supplier | PII | Plaintext storage | Acceptable as plaintext; mask in display if needed |
| ContactNumber | Management | PII | Plaintext storage | Acceptable as plaintext; restrict access |
| Address | Management | PII | Plaintext storage | Acceptable as plaintext; restrict access |
| CashFLOW | Supplier | Financial | Plaintext numeric storage | Encrypt at rest for financial compliance; add audit trail |
| UnitPrice | Inventory | Financial | Plaintext numeric storage | Acceptable; add audit trail for price changes |

---

## LAYER 7 — Test Specification Document

> See [Appendix A — Layer Descriptions](#appendix-a--layer-descriptions) for guidance on what this layer covers and why it matters.

### 7.1 Unit Test Catalogue

**Database Initialisation**

| Test ID | Given | When | Then |
|---|---|---|---|
| UT-DB-01 | Application folder does not exist | Application starts (→ OP-01) | Folder is created; database file with all tables exists |
| UT-DB-02 | Application folder exists but database file is missing | Application starts (→ OP-01) | Database file created with all six tables |
| UT-DB-03 | Application folder and database file both exist | Application starts (→ OP-01) | No changes; existing database preserved |

**Company Management**

| Test ID | Given | When | Then |
|---|---|---|---|
| UT-CO-01 | MyCompany table is empty | Main form shown (→ OP-02) | Company setup form is displayed |
| UT-CO-02 | MyCompany table has one record | Main form shown (→ OP-02) | Company name and registration displayed |
| UT-CO-03 | User provides all required company fields | Save company details (→ OP-05) | Record inserted; success message shown |
| UT-CO-04 | User enters company name "Acme Corp" | Company name text changes (→ RULE-3) | Auto-generated DB name is "SLite_Acme" |
| UT-CO-05 | User provides empty company name | Save company details (→ OP-05) | Validation error raised |

**Inventory Management**

| Test ID | Given | When | Then |
|---|---|---|---|
| UT-IN-01 | Supplier "Acme Corp" exists | User selects Acme Corp from dropdown (→ OP-14) | Company ID, address, telephone auto-populated |
| UT-IN-02 | Supplier selected, product name "Widget" entered | Product name text changes (→ RULE-2) | Item ID generated as "Acme_Widget" |
| UT-IN-03 | All inventory fields populated | Save inventory item (→ OP-07) | Record inserted; success shown; fields cleared; parent grid refreshed |
| UT-IN-04 | Search text "WID" entered in code search | Search by code (→ OP-08) | Grid shows records where Code contains "WID" |
| UT-IN-05 | Search text "Widget" entered in name search | Search by name (→ OP-09) | Grid shows records where ProductName contains "Widget" |
| UT-IN-06 | Item selected and delete confirmed | Delete inventory item (→ OP-10) | Record deleted; grid refreshed |
| UT-IN-07 | Item selected and delete cancelled | Delete inventory item (→ OP-10) | No deletion; grid unchanged |
| UT-IN-08 | No suppliers exist | Load supplier dropdown (→ OP-04) | Dropdown is empty |

**Supplier Management**

| Test ID | Given | When | Then |
|---|---|---|---|
| UT-SU-01 | User enters company name "Global Ltd" | Company name text changes (→ RULE-1) | Company ID generated as "SLite_Global" |
| UT-SU-02 | All supplier fields populated | Save supplier (→ OP-11) | Record inserted; success message shown |
| UT-SU-03 | Search text "Glob" entered | Search by name (→ OP-12) | Grid shows suppliers where CompanyName contains "Glob" |
| UT-SU-04 | Supplier selected and delete confirmed | Delete supplier (→ OP-13) | Record deleted; grid refreshed |
| UT-SU-05 | Supplier selected and delete cancelled | Delete supplier (→ OP-13) | No deletion; grid unchanged |
| UT-SU-06 | Duplicate supplier name entered | Save supplier (→ OP-11) | Error raised (duplicate key) |

**User Management**

| Test ID | Given | When | Then |
|---|---|---|---|
| UT-US-01 | Username, name, password provided | Add user (→ OP-06) | Record inserted; success shown; fields cleared |
| UT-US-02 | Duplicate username provided | Add user (→ OP-06) | Error raised (duplicate primary key) |

### 7.2 E2E User Journey Specifications

| Journey ID | Name | Steps |
|---|---|---|
| J1 | First-Run Setup and Inventory Creation | 1. Launch application (SCR-01 splash displays) 2. Main form loads (SCR-03); no company detected 3. Company setup form opens (SCR-04) 4. Enter company details and save 5. Main form shows company name 6. Click "Add Supplier" (SCR-11) 7. Enter supplier details and save 8. Click "Add Item" (SCR-08) 9. Select supplier from dropdown 10. Enter item details and save 11. Verify item appears in inventory grid. Verify: Inventory grid shows new item with correct supplier |
| J2 | Inventory Search and Delete | 1. Launch application (SCR-03 loads with data) 2. Click "Delete Item" (SCR-10) 3. Enter partial code in search box 4. Verify matching items appear in grid 5. Select item for deletion 6. Confirm deletion dialog 7. Verify item removed from grid 8. Close form; return to SCR-03 9. Verify inventory grid no longer shows deleted item. Verify: Item permanently removed from database |
| J3 | Supplier CRUD Lifecycle | 1. Add new supplier via SCR-11 2. Verify supplier appears in SCR-03 supplier tab 3. Search for supplier via SCR-12 4. Select supplier for update 5. Delete supplier via SCR-13 with confirmation 6. Verify supplier removed from grid. Verify: Supplier lifecycle (create, read, delete) completes without errors |
| J4 | User Account Creation | 1. Click "Add User" from SCR-03 (opens SCR-05) 2. Enter username, full name, and password 3. Click Add User 4. Verify success message 5. Verify fields cleared for next entry. Verify: Security table contains new record |

### 7.3 Integration Test Map

```
Accounting-Basic — Operation Test Map
├── Database
│   └── OP-01 InitialiseDatabase — success, FOLDER_CREATE_FAILED, DB_CREATE_FAILED
├── Company
│   ├── OP-02 LoadCompanyInformation — success, DB_CONNECTION_FAILED, NO_COMPANY_DATA
│   └── OP-05 SaveCompanyDetails — success, INSERT_FAILED, VALIDATION_ERROR
├── Inventory
│   ├── OP-03 LoadInventoryRecords — success, DB_CONNECTION_FAILED, QUERY_FAILED
│   ├── OP-07 CreateInventoryItem — success, INSERT_FAILED, SUPPLIER_NOT_FOUND
│   ├── OP-08 SearchInventoryByCode — success, QUERY_FAILED, NO_MATCHES
│   ├── OP-09 SearchInventoryByName — success, QUERY_FAILED, NO_MATCHES
│   └── OP-10 DeleteInventoryItem — success, USER_CANCELLED, DELETE_FAILED, RECORD_NOT_FOUND
├── Supplier
│   ├── OP-04 LoadSupplierRecords — success, DB_CONNECTION_FAILED, QUERY_FAILED
│   ├── OP-11 CreateSupplierRecord — success, INSERT_FAILED
│   ├── OP-12 SearchSupplierByName — success, QUERY_FAILED
│   ├── OP-13 DeleteSupplierRecord — success, USER_CANCELLED, DELETE_FAILED
│   └── OP-14 LoadSupplierDetails — success, SUPPLIER_NOT_FOUND
└── User Security
    └── OP-06 CreateSecurityUser — success, INSERT_FAILED
```

### 7.4 Edge Case Register

| # | Edge Case | Expected Behaviour |
|---|---|---|
| EC-1 | Empty string passed as product name for ID generation | Item ID generation produces invalid format (e.g., "Supplier_"); raise VALIDATION_ERROR before insert |
| EC-2 | Supplier name with no spaces (single word) | Company ID generated correctly as "SLite_" + full name; Item ID uses full name as prefix |
| EC-3 | Duplicate Item_Id generated (two products starting with same word from same supplier) | Insert fails on primary key constraint; error should be surfaced to user |
| EC-4 | Special characters in company name (apostrophes, quotes) | SQL injection via string concatenation; current code is vulnerable — must use parameterised queries |
| EC-5 | Empty database — no suppliers exist when opening Add Inventory | Supplier dropdown is empty; user cannot create inventory item; should show guidance message |
| EC-6 | Delete supplier that has inventory items linked to it | Deletion succeeds (no FK constraint); inventory items become orphaned with invalid Company_Id |
| EC-7 | Very long text input (1000+ characters) in NCHAR fields | SQLite accepts without truncation; may cause display issues in fixed-width grid columns |
| EC-8 | Non-numeric text entered in Quantity, UnitPrice, or UnitTax fields | Stored as text successfully (no type validation); calculations will fail or produce wrong results |
| EC-9 | Multiple MyCompany records inserted (singleton not enforced) | All records returned by query; display shows last-read record; behaviour unpredictable |
| EC-10 | Concurrent database access (two instances of application) | SQLite file locking conflict; second instance may get SQLITE_BUSY error |
| EC-11 | Database file locked or read-only | Application startup fails silently or shows generic error; no recovery path |
| EC-12 | Empty password in user creation | Record inserted with empty password field; authentication (if implemented) would accept empty string |

---

## QUALITY GATES CHECKLIST

- [x] No source-language-specific syntax appears in any business rule description
- [x] All data types use canonical vocabulary (Integer, Text, Decimal, Boolean, DateTime, Blob, Null, Enumeration)
- [x] L2 uses ENTITY: format with Attributes, Invariants, Relationships, and Migration Notes
- [x] L3 uses RULE-n format with Category, Trigger, Source, and PROCEDURE...BEGIN...END pseudocode
- [x] L4 uses SCREEN: SCR-nn format with Entry/Exit Conditions and ACTION: pseudocode blocks
- [x] L5 uses OPERATION: OP-nn format with Input/Output tables, Pseudocode, and Error States
- [x] L6 includes PROCEDURE...BEGIN...END pseudocode for authentication, session validation, and authorisation
- [x] No target-technology references anywhere (no protocol methods, serialisation formats, named libraries, or framework names)
- [x] All injection risks are flagged [RISK: CRITICAL] in L6.4
- [x] All hardcoded credentials and storage paths are flagged in L6.4 and L1.7
- [x] Every source screen module has a corresponding SCREEN: block with Screen ID (→ L4.1, L4.2)
- [x] All cross-references use standard (→ Lx.Identifier) notation
- [x] A developer with no knowledge of the source language can implement any module from this document alone

---

## DOCUMENT METADATA

| Field | Value |
|---|---|
| Template version | 2.0 — Language-Agnostic Edition |
| Produced by | Claude (reverse-engg-analysis-doc skill) |
| Reviewed by | [Pending human review] |
| Sign-off date | [Pending] |
| Risk register reviewed by | [Pending] |
| Risk register sign-off date | [Pending] |

---

## APPENDIX A — Layer Descriptions

This appendix explains the purpose and intent of each layer. These descriptions are reference material for architects and analysts — they do not form part of the deliverable output.

---

### Layer 1 — System Architecture Document

Layer 1 answers the question *"how is this system put together?"* before you read a single line of logic. It maps the high-level structure — what the projects are, where the entry point is, which code handles which concern, what external libraries are pulled in, and what platform-specific items will become obstacles if the system is ever moved. Every other layer builds on this foundation. If Layer 1 is incomplete, the rest of the document has no reliable home.

---

### Layer 2 — Data Model Document

Layer 2 answers the question *"what does the system remember, and how is it structured?"* It extracts every piece of data the system persists — whether in a relational store, flat files, or in-memory structures — and describes it in terms that any storage technology can consume. The output is an entity catalogue with canonical types, a relationship map, and a register of data quality risks. This layer is the contract that both the backend storage designer and the domain layer developer work from.

---

### Layer 3 — Business Logic Document

Layer 3 answers the question *"what rules govern what the system does?"* This is the highest-value layer in the entire document. It extracts every business rule — validation, calculation, workflow decision, invariant — from wherever it is buried in the source code and restates it in plain English and pseudocode. Rules discovered here are completely independent of any UI, storage technology, or programming language. A developer who has never seen the original system must be able to read Layer 3 and know exactly what the system is supposed to enforce.

---

### Layer 4 — Interaction Model Document

Layer 4 answers the question *"what does the user see and do, and what does the system do in response?"* It documents every screen in the system — what data each screen displays, what actions the user can take, what conditions must be met before an action executes, and how the system responds to both success and failure. The output is entirely independent of any specific UI framework; it describes behaviour, not implementation. A UI designer can use this layer to create wireframes, and a frontend developer can use it to know exactly what logic sits behind each user action.

---

### Layer 5 — Service Operations Catalogue

Layer 5 answers the question *"what does the system do with data — what goes in, what comes out, and what can go wrong?"* Every distinct operation the system performs on persistent data or an external service gets its own record. Each record defines the operation's type (COMMAND if it changes state, QUERY if it only reads), its inputs with types and validation rules, its outputs, its preconditions, its postconditions, and every possible error state. The pseudocode makes the logic executable in any language. This layer is the primary contract for the backend developer, and it connects directly to both the business rules in Layer 3 and the screens in Layer 4.

---

### Layer 6 — Security & Access Control Document

Layer 6 answers the question *"who can do what, how is identity established, and where are the vulnerabilities?"* It documents every role in the system, maps each role's permissions against every operation from Layer 5, describes the authentication and session management flow in pseudocode, and produces a security risk register listing every vulnerability found in the source code. This layer is critical for any migration because legacy systems frequently contain risks — unsanitised inputs, hardcoded credentials, plaintext sensitive data — that must be explicitly documented and remediated before reimplementation, not discovered after deployment.

---

### Layer 7 — Test Specification Document

Layer 7 answers the question *"how do we know the reimplemented system is correct?"* It derives test cases directly from the business rules in Layer 3 and the operation contracts in Layer 5 — without assuming any specific test tooling. Every test is written in Given / When / Then format so it can be implemented in any test framework. This layer also captures user journeys (multi-step end-to-end flows), an integration test map showing which error codes each operation must handle, and an edge case register for boundary conditions found in the source code. Completing this layer before implementation begins turns the design document into a verification contract.
