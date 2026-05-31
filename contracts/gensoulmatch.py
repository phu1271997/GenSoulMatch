# v0.2.16
# { "Depends": "py-genlayer:1jb45aa8ynh2a9c9xn3b7qqh8sm5q93hwfp7jqmwsfhh8jpz09h6" }
from genlayer import *
import json


@gl.evm.contract_interface
class _Recipient:
    class View:
        pass

    class Write:
        pass


class Contract(gl.Contract):
    # --- Souls ---
    soul_owner: TreeMap[u256, Address]
    soul_profile: TreeMap[u256, str]
    soul_url: TreeMap[u256, str]
    soul_contact: TreeMap[u256, str]

    # --- Listings ---
    listing_owner: TreeMap[u256, Address]
    listing_url: TreeMap[u256, str]
    listing_desc: TreeMap[u256, str]
    listing_status: TreeMap[u256, str]  # "OPEN" / "CLOSED"
    listing_bounty: TreeMap[u256, u256]

    # --- Matches ---
    match_soul: TreeMap[u256, u256]
    match_listing: TreeMap[u256, u256]
    match_score: TreeMap[u256, u256]  # 0-100
    match_verdict: TreeMap[u256, str]  # JSON string from LLM
    match_status: TreeMap[u256, str]  # "PENDING" / "MATCHED" / "PASSED"

    # --- Counters / config ---
    soul_count: u256
    listing_count: u256
    match_count: u256
    min_score: u256
    admin: Address

    def __init__(self):
        # Rule 2: Only scalars here. TreeMap / DynArray fields are auto-instantiated.
        self.soul_count = u256(0)
        self.listing_count = u256(0)
        self.match_count = u256(0)
        self.min_score = u256(75)
        self.admin = gl.message.sender_address

    # ---------- Config ----------
    @gl.public.write
    def set_min_score(self, new_min: u256):
        assert gl.message.sender_address == self.admin, "only admin"
        assert new_min <= u256(100), "score limit is 100"
        self.min_score = new_min

    # ---------- Registration ----------
    @gl.public.write
    def register_soul(self, profile_text: str, profile_url: str, contact: str) -> u256:
        sid = self.soul_count
        self.soul_owner[sid] = gl.message.sender_address
        self.soul_profile[sid] = profile_text
        self.soul_url[sid] = profile_url
        self.soul_contact[sid] = contact
        self.soul_count = sid + u256(1)
        return sid

    @gl.public.write.payable
    def create_listing(self, listing_url: str, description: str) -> u256:
        lid = self.listing_count
        self.listing_owner[lid] = gl.message.sender_address
        self.listing_url[lid] = listing_url
        self.listing_desc[lid] = description
        self.listing_status[lid] = "OPEN"
        self.listing_bounty[lid] = gl.message.value
        self.listing_count = lid + u256(1)
        return lid

    @gl.public.write
    def close_listing(self, listing_id: u256):
        assert self.listing_owner[listing_id] == gl.message.sender_address, "not listing owner"
        self.listing_status[listing_id] = "CLOSED"

    # ---------- Matching ----------
    @gl.public.write
    def request_match(self, soul_id: u256, listing_id: u256) -> u256:
        assert self.soul_owner[soul_id] == gl.message.sender_address, "not your soul profile"
        assert self.listing_status[listing_id] == "OPEN", "listing not open"
        mid = self.match_count
        self.match_soul[mid] = soul_id
        self.match_listing[mid] = listing_id
        self.match_status[mid] = "PENDING"
        self.match_count = mid + u256(1)
        return mid

    # ---------- AI resonance core (Rule 7) ----------
    @gl.public.write
    def evaluate_match(self, match_id: u256) -> str:
        assert self.match_status[match_id] == "PENDING", "already evaluated"
        soul_id = self.match_soul[match_id]
        listing_id = self.match_listing[match_id]
        profile = self.soul_profile[soul_id]
        soul_link = self.soul_url[soul_id]
        listing_text = self.listing_desc[listing_id]
        listing_link = self.listing_url[listing_id]

        def leader_fn():
            soul_ctx = ""
            if soul_link:
                try:
                    # Fetch external personal context (web page)
                    soul_ctx = gl.nondet.web.render(soul_link, mode="text")[:3000]
                except Exception:
                    soul_ctx = ""

            listing_ctx = ""
            if listing_link:
                try:
                    # Fetch external listing details (web page)
                    listing_ctx = gl.nondet.web.render(listing_link, mode="text")[:3000]
                except Exception:
                    listing_ctx = ""

            task = (
                "You are a perceptive matchmaker. Compare a PERSON and an IDEA/PROJECT on their "
                "deeper alignment: shared values, mission, energy, and skills fit ('destiny fit'). "
                "Be honest and calibrated; not everything is a high score.\n\n"
                "PERSON PROFILE:\n" + profile + "\n\n"
                "PERSON PUBLIC CONTEXT:\n" + soul_ctx + "\n\n"
                "LISTING DESCRIPTION:\n" + listing_text + "\n\n"
                "LISTING PUBLIC CONTEXT:\n" + listing_ctx + "\n\n"
                "Return ONLY valid JSON, no markdown, with keys: "
                '{"match_score": int (0-100), '
                '"resonance": {"values": int, "mission": int, "energy": int, "skills_fit": int}, '
                '"shared_themes": [str], '
                '"reasoning": str, '
                '"recommendation": "CONNECT|PASS" }'
            )
            return gl.nondet.exec_prompt(task, response_format="json")

        def validator_fn(leader_result) -> bool:
            if not isinstance(leader_result, gl.vm.Return):
                return False
            try:
                # Validate structured JSON format
                data = json.loads(leader_result.calldata)
                return (
                    "match_score" in data and
                    "resonance" in data and
                    "recommendation" in data
                )
            except Exception:
                return False

        # Execute non-deterministic AI and Scraper calls
        verdict_raw = gl.vm.run_nondet_unsafe(leader_fn, validator_fn)

        # ---- DETERMINISTIC STATE ACTIONS AFTER NONDET BLOCK ----
        verdict_str = (
            verdict_raw
            if isinstance(verdict_raw, str)
            else json.dumps(verdict_raw)
        )
        self.match_verdict[match_id] = verdict_str

        try:
            v = json.loads(verdict_str)
        except Exception:
            self.match_status[match_id] = "PASSED"
            self.match_score[match_id] = u256(0)
            return verdict_str

        score = int(v.get("match_score", 0))
        rec = str(v.get("recommendation", "PASS"))
        self.match_score[match_id] = u256(max(0, min(100, score)))

        if score >= int(self.min_score) or rec == "CONNECT":
            self.match_status[match_id] = "MATCHED"
            bounty = self.listing_bounty[listing_id]
            if bounty > u256(0):
                # Safe transfer of GEN bounty via Recipient ghost contract stub
                self.listing_bounty[listing_id] = u256(0)
                _Recipient(self.soul_owner[soul_id]).emit_transfer(value=bounty)
        else:
            self.match_status[match_id] = "PASSED"

        return verdict_str

    # ---------- Views ----------
    @gl.public.view
    def get_match_status(self, match_id: u256) -> str:
        return self.match_status[match_id]

    @gl.public.view
    def get_match_score(self, match_id: u256) -> u256:
        return self.match_score[match_id]

    @gl.public.view
    def get_match_verdict(self, match_id: u256) -> str:
        return self.match_verdict[match_id]

    @gl.public.view
    def get_soul_owner(self, soul_id: u256) -> Address:
        return self.soul_owner[soul_id]

    @gl.public.view
    def get_soul_profile(self, soul_id: u256) -> str:
        return self.soul_profile[soul_id]

    @gl.public.view
    def get_soul_url(self, soul_id: u256) -> str:
        return self.soul_url[soul_id]

    @gl.public.view
    def get_soul_contact(self, soul_id: u256) -> str:
        return self.soul_contact[soul_id]

    @gl.public.view
    def get_listing_owner(self, listing_id: u256) -> Address:
        return self.listing_owner[listing_id]

    @gl.public.view
    def get_listing_url(self, listing_id: u256) -> str:
        return self.listing_url[listing_id]

    @gl.public.view
    def get_listing_desc(self, listing_id: u256) -> str:
        return self.listing_desc[listing_id]

    @gl.public.view
    def get_listing_status(self, listing_id: u256) -> str:
        return self.listing_status[listing_id]

    @gl.public.view
    def get_listing_bounty(self, listing_id: u256) -> u256:
        return self.listing_bounty[listing_id]

    @gl.public.view
    def get_soul_count(self) -> u256:
        return self.soul_count

    @gl.public.view
    def get_listing_count(self) -> u256:
        return self.listing_count

    @gl.public.view
    def get_match_count(self) -> u256:
        return self.match_count

    @gl.public.view
    def get_min_score(self) -> u256:
        return self.min_score

    @gl.public.view
    def get_match_details(self, match_id: u256) -> DynArray[u256]:
        # Returns DynArray of [soul_id, listing_id]
        details = DynArray[u256]()
        details.append(self.match_soul[match_id])
        details.append(self.match_listing[match_id])
        return details
