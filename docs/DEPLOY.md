# GenSoulMatch Deployment Manual & Cheatsheet

Follow this protocol to deploy and test the GenSoulMatch Intelligent Contracts on **GenLayer Studio**.

---

## 🚀 Step-by-Step Deploy Procedure

1. **Access the IDE:**
   Open [GenLayer Studio IDE](https://studio.genlayer.com/run-debug) in your web browser.

2. **Clean State Setup:**
   - Go to **Settings** (gear icon in bottom left).
   - Click **Reset Storage** and confirm.
   - Perform a **Hard Refresh** of the browser (`Cmd + Shift + R` on macOS, or `Ctrl + Shift + F5` on Windows).

3. **Deploy Sanity Contract first:**
   - Load the file [storage_test.py](file:///Users/peter/AI/GenSoulMatch/contracts/storage_test.py).
   - In the sidebar, select **Deploy**.
   - Confirm successful compilation and deployment.
   - Once deployed, execute a write operation (e.g. `bump(5)`) and read `get_counter()` to verify storage state updates.
   - If this succeeds, you have confirmed that the GenVM sandbox and your workspace are fully functional.

4. **Deploy Main Intelligent Contract:**
   - Load [gensoulmatch.py](file:///Users/peter/AI/GenSoulMatch/contracts/gensoulmatch.py).
   - Compile and click **Deploy**.
   - Copy the deployed address.
   - Paste the address into [genlayer.ts](file:///Users/peter/AI/GenSoulMatch/frontend/src/genlayer.ts) in the `CONTRACT_ADDRESS` constant placeholder.

5. **Confirming Transaction Success:**
   - Always **click the transaction block** in the transaction sidebar.
   - Check the logs. Confirm that it displays **`Result: SUCCESS`** (and not just `Status: FINALIZED`).
   - If it displays `Result: ERROR`, check the traceback against the Troubleshooting Map below.

---

## ⚠️ Non-Negotiable Contract Development Rules

### Rule 1: Fixed SDK Header
The first two lines of every contract file must specify the exact version and dependencies.
```python
# v0.2.16
# { "Depends": "py-genlayer:1jb45aa8ynh2a9c9xn3b7qqh8sm5q93hwfp7jqmwsfhh8jpz09h6" }
from genlayer import *
```
*Effect of Violation:* Falling back to v0.1.0 causing errors like `Contract Queues not found`, `Contract IdlenessPhase not found`, and `Contract RevealingPhase not found`.

### Rule 2: No TreeMap/DynArray In-Method Reassignments
GenVM automatically instantiates all `TreeMap` and `DynArray` variables declared in class annotations.
*Effect of Violation:* Reassigning them in `__init__` (e.g., `self.scores = TreeMap()`) throws `AssertionError: Is right the same storage type? TreeMap <- TreeMap`. Initialize only scalar values (`u256`, `str`, `Address`, `bool`) in `__init__`.

### Rule 3: No Floats in Public Signatures
*Effect of Violation:* The GenVM schema compiler rejects public methods utilizing `float` arguments or return values. Use scaled `int` or `u256` types.

### Rule 4: Allowed Public Method Types Only
- **Allowed:** `str`, `bool`, `bytes`, `int`, sized integers (`u8`..`u256`, `i8`..`i256`), `Address`, `DynArray[T]`, `TreeMap[K, V]`.
- **Forbidden:** `float`, raw `list`, raw `dict`, custom classes, or generic structures.

### Rule 5: State Variables Must Be Declared in Class Annotations
Use `TreeMap` / `DynArray` for any collection fields. Never use Python raw `dict` or `list` for persistent storage variables.

### Rule 6: Main Class Name
The primary contract class must be named exactly `Contract` and extend `gl.Contract`.
*Effect of Violation:* Compiler throws `"cannot find entry point"`.

### Rule 7: Enforce consensus on non-deterministic operations
All calls to `gl.nondet.web.render` and `gl.nondet.exec_prompt` must reside inside the `leader_fn` block inside `gl.vm.run_nondet_unsafe(leader_fn, validator_fn)`.

### Rule 13: Avoid Explicit/Alias Imports
Never use `import genlayer as gl` or `import genlayer`. The sandbox environment injects global helper modules directly via `from genlayer import *`. Double importing conflicts and breaks class extensions.

---

## 🛠️ Troubleshooting Map

| Diagnostic Traceback | Likely Root Cause | Action Item |
| :--- | :--- | :--- |
| `Contract Queues not found` | Missing Rule 1 header lines. | Re-add lines 1-2 exactly as shown. |
| `AssertionError: TreeMap <- TreeMap` | Violated Rule 2 in `__init__`. | Remove `TreeMap()` / `DynArray()` initializations in constructor. |
| `cannot find entry point` | Violated Rule 6 (invalid class name). | Change contract class declaration to `class Contract(gl.Contract)`. |
| `AttributeError: module 'genlayer' has no attribute 'Contract'` | Violated Rule 13 (explicit import). | Remove all duplicate/alias imports; use only `from genlayer import *`. |
| Nondet crash / VM timeout | Violated Rule 7 (direct nondet call). | Wrap the render/exec_prompt methods inside `run_nondet_unsafe`. |
| Local variables outdated | State caching or version collision. | Clear storage from Settings panel and hard refresh your browser. |
