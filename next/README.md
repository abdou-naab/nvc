# Version Control System: Architecture & Workflow Documentation

## System Overview

This document outlines a custom version control system built with content-addressable storage and delta compression. The system provides file management, versioning, collaboration features, and comprehensive audit logging.

## Core Architecture

### Content-Addressable Storage

Files are stored based on their content hash, not filenames, providing:

- **Deduplication**: Identical content is stored only once, regardless of filenames
- **Integrity**: Content can be verified against its hash
- **Scalability**: Files are distributed across a balanced directory structure

#### Storage Implementation

1. **File Hashing**: Each file's content is hashed using SHA-256
2. **Directory Structure**:
   - First 2 characters of hash become folder name
   - Remaining characters become filename
   - Example: Hash `a591a6d40b...` → Path: `/data/objects/a5/91a6d40b...`
3. **Organization Benefits**:
   - Balanced distribution (256 possible first-level folders)
   - Improved access speed through smaller directories

### Delta Compression

For file updates, the system intelligently determines whether to store full files or deltas (changes only):

#### Delta Strategy

- **When to Use Deltas**:
  - Text files, code, and documents with small changes
  - When the delta is significantly smaller than the full file
- **When to Use Full Files**:
  - Compressed formats (images, video, ZIP)
  - Files with extensive changes
  - Very small files where delta overhead isn't justified

#### Version Chain Management

To prevent performance degradation from long delta chains:

- After a configurable number of deltas (e.g., 10), a new full file is created
- This full file becomes the new base for future deltas
- Reconstruction remains efficient regardless of version history length

## Database Schema

The system uses Oracle for structured data storage with the following key tables:

### User & Authentication Tables

- `nvc_users`: Stores user credentials and roles (ADMIN, DEVELOPER, USER, SUPER_ADMIN)

### Project Management

- `nvc_projects`: Project metadata with creator reference
- `nvc_project_members`: Many-to-many relationship between users and projects
- `nvc_directories`: Hierarchical folder structure within projects

### File Management

- `nvc_files`: Core file metadata (name, hash, size, location)
- `nvc_file_versions`: Version history with delta indicators
- `nvc_file_locks`: Concurrency control for file editing

### Collaboration

- `nvc_pull_requests`: Change proposals for review
- `nvc_pull_request_files`: Files associated with each pull request
- `nvc_issues`: Project issue tracking

### Auditing

- `nvc_audit_log`: Comprehensive action tracking across the system

## Workflow Processes

### 1. File Upload & Storage

```mermaid
flowchart TD
    A[User uploads file] --> B{Hash content}
    B --> C{Hash exists?}
    C -- Yes --> D[Reference existing file]
    C -- No --> E[Store file by hash]
    E --> F[Create DB entries]
    D --> F
    F --> G[Record in audit log]
```

#### Process Details:

1. User selects file for upload within a project directory
2. System hashes file content (SHA-256)
3. System checks for existing hash in database:
   - If found: Reuse existing file reference
   - If new: Store in content-addressable filesystem
4. Create/update database records:
   - `nvc_files`: Basic file metadata
   - `nvc_file_versions`: Initial version record (version 1, is_delta=0)
5. Record CREATE action in audit log

### 2. File Updates & Version Management

```mermaid
flowchart TD
    A[User requests file edit] --> B{Check file lock}
    B -- Locked --> C[Wait or notify]
    B -- Available --> D[Lock file]
    D --> E[File edit]
    E --> F[Upload changes]
    F --> G{Hash changed?}
    G -- No --> H[No change needed]
    G -- Yes --> I{Delta efficient?}
    I -- Yes --> J[Store delta]
    I -- No --> K[Store full file]
    J --> L[Update version records]
    K --> L
    L --> M[Release lock]
    M --> N[Record in audit log]
```

#### Process Details:

1. User requests file edit
2. System checks `nvc_file_locks` and creates a lock if available
3. After editing, user uploads changes
4. System compares content hash with existing version:
   - Same hash: Ignore update (no changes)
   - Different hash: Determine storage approach
5. For different content:
   - Calculate delta if appropriate
   - Store delta or full file based on efficiency
6. Update database:
   - Create new record in `nvc_file_versions` (increment version)
   - Update hash in `nvc_files` to reflect current state
7. Release file lock
8. Record UPDATE action in audit log

### 3. Pull Request Workflow

```mermaid
flowchart TD
    A[User creates PR] --> B[Record PR metadata]
    B --> C[Associate modified files]
    C --> D[Record in audit log]
    D --> E[Review process]
    E --> F{Approved?}
    F -- Yes --> G[Merge changes]
    F -- No --> H[Close/reject PR]
    G --> I[Update PR status to MERGED]
    H --> J[Update PR status]
    I --> K[Record in audit log]
    J --> K
```

#### Process Details:

1. User creates pull request with title and description
2. System records PR in `nvc_pull_requests`
3. Modified files are associated via `nvc_pull_request_files`
4. Review process occurs
5. Upon approval:
   - PR status updated to MERGED
   - Associated file changes are integrated
6. OR upon rejection:
   - PR status updated to REJECTED or CLOSED
7. All actions recorded in audit log

### 4. File Access & Reconstruction

```mermaid
flowchart TD
    A[User requests file] --> B{Get latest version}
    B --> C{Is delta?}
    C -- No --> D[Return full file]
    C -- Yes --> E[Load base file]
    E --> F[Apply deltas sequentially]
    F --> G[Return reconstructed file]
```

#### Process Details:

1. User requests file access
2. System queries database for latest version information
3. If latest version is a full file:
   - Retrieve directly by hash
4. If latest version requires delta reconstruction:
   - Load base file
   - Apply sequential deltas
   - Return reconstructed content
5. Record DOWNLOAD action in audit log

## Data Integrity & Safety Features

### Concurrency Control

- File locking prevents simultaneous edits
- Database constraints enforce referential integrity
- Transaction management for multi-step operations

### Audit Trail

- Every critical action is recorded with:
  - User identification
  - Timestamp
  - Action type
  - Affected entity
  - Project context
  - Additional details

### Soft Deletion

- Files and directories are marked as deleted rather than immediately removed
- `is_deleted` flag allows for recovery operations
- Orphaned storage objects are eventually removed by background processes

## Future Implementation Considerations

This documentation covers the base version. Future enhancements may include:

- Advanced access control with fine-grained permissions
- Branch and merge functionality for parallel development
- Enhanced PR workflows with automated testing
- Search functionality across file content
- External system integrations
- Mobile client applications
- Performance optimization for large files

<!-- ```mermaid
flowchart TD
    A[User uploads file] --> B{Hash content}

    B --> C{Hash exists?}
    C -- Yes --> D[Reference existing file]
    C -- No --> E[Store file by hash]
    E --> F[Create DB entries]
    D --> F
    F --> G[Record in audit log]

```

```

<br/>
<br/>
<br/>
<br/>

# New Project Files

```mermaid
  flowchart  TD
  A[import zip] --> B(PersistDirectoryTree)
  B -->C(save its metadata for files table)
  B --> D(save its metadata for files versions) --> E
  C --> E(save the version as last version for each file of the document)
  E --> F(Zstd.compress and store_files)
     F --> G(audit log)
```

<br/>
<br/>
<br/>

---

# Rename a File

```mermaid
   flowchart TD
   A{is directory ?}
   A -- yes --> B{dir exists at the same level with the same name ?}
   A -- no --> C{the parent dir contains a file with the same name ?}
   B -- yes --> D(throw BadRequestException)
   B -- no --> E(change name and audit log)
   C -- yes --> D
   C -- no --> E
```

<br/>
<br/>
<br/>

---

# Add File to Dir

```mermaid
   flowchart TD
   A(Upload file) --> B{file hash -content- or name already exists?}
   B -- yes --> C(throw new BadRequestException)
   B -- no --> D(storeFile, metadata in the dir)

```

<br/>
<br/>
<br/>

# Add sub-dir to Dir

```mermaid
   flowchart TD
   A(Upload file) --> B{dir name already exists?}
   B -- yes --> C(throw new BadRequestException)
   B -- no --> D(PersistDirectoryTree)
```

<br/>
<br/>
<br/>
<br/>

---

# UPDATE SINGLE

```mermaid
   flowchart TD
   A{is directory}
   A -- yes --> B(Update Single Directory)
   A -- no --> C[UPDATE SINGLE FILE]
   C --> D{Same mimetype ?}
   D -- no --> D1(throw new BadRequestException)
   D -- yes --> D2{try to lock file ...}
   D2 -- file not locked --> E(compute hash)
   D2 -- file already locked --> D4(return NOT_ACCEPTABLE)
   E --> E1(check if content is the same)
   E1 -- yeh --> E2{File Have a last version ?}
   E2 -- no --> E3(save the used as last version)
   E2 -- yes --> E4(Compute Diff with the last version) --> F
   F{diffSize < fullSize * 0.5 ? }
   F -- yes --> G(Compute hash for the diff and store it with saveNewFileVersion isDiff=true -> unlock file)
   F -- no --> G1(we store the updated file itself -> unlock file)
   B --> B1{Has a locked file ?}
   B1 -- yes --> B2(return an error)
   B1 -- no --> B3[SYNC DIRECTORY]
   B3 -- to its files --> B4(do updateSingleFile for the files that have the same name, delete/add the others)
   B3 -- to its sub-dirs --> B5(do add/delete the subdirs that doesnt have the same name, and for the subdirs with the same name do _SYNC DIRECTORY_) --> B3

   B4 --> H
   B5 --> H
   H(Update the Name of the root dir updated if its not  the same)
```

<br/>
<br/>
<br/>
<br/>

# diff workflow

```mermaid
flowchart TD
    A[User updates file]
    A --> B{User marks update as Base?}

    %% If user marks as base
    B -- Yes --> C[Save full file version as Base]
    C --> D[Delete/Merge preceding diff versions between last Base and new Base]

    %% If user does not mark as base
    B -- No --> E{File is Text?}
    E -- No --> F[Save full file version -binary or small file-]

    E -- Yes --> G[Compute diff from last version]
    G --> H{Diff size < Threshold?}
    H -- Yes --> I[Store update as diff version]
    H -- No --> F

    %% Append new version to history
    I --> J[Append new version to version chain]
    F --> J

    %% Scheduled Automatic Consolidation
    J --> K[Scheduled Consolidation checks for long diff chains]
    K --> L{Too many diffs or large total diff size?}
    L -- Yes --> M[Merge diffs into a consolidated diff version]
    L -- No --> N[Keep current version chain]

    %% End of flow
    M --> O[Version history updated]
    N --> O[Version history updated]

```

#

#

```mermaid
graph TD
    A[Request] --> B{Has Token?}
    B -->|No| C{Is Public Path?}
    B -->|Yes| D{Is Public Path?}
    C -->|No| E[Redirect to Login]
    C -->|Yes| F[Allow Access]
    D -->|Yes| G[Redirect to Home]
    D -->|No| H[Allow Access]
```
