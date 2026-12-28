import datetime as dt
import unittest
from audit_outbox import audit, instant

NOW=instant("2026-12-28T09:35:00Z")
def row(**kw):
    x=dict(id="1",kind="post",post_key="edition:part",account="account",locale="pt",
           state="ready",approved="true",attempt_id="",attempted_at="",post_id="",
           permalink="",verified_at="",due_at="2026-12-28T09:00:00Z",
           expires_at="2026-12-28T10:00:00Z",container_id="")
    x.update(kw);return x
def codes(*rows):
    return {x["code"] for x in audit(rows,NOW)["findings"]}
class AuditTests(unittest.TestCase):
    def test_ready_manual_only(self):
        result=audit([row()],NOW)
        self.assertEqual(result["eligible_for_manual_preflight"],["1"])
        self.assertFalse(result["automatic_dispatch_allowed"])
        self.assertFalse(result["storage_deletion_allowed"])
    def test_expired(self):
        self.assertIn("ready_expired",codes(row(expires_at="2026-12-28T09:20:00Z")))
    def test_future_due(self):
        self.assertEqual(audit([row(due_at="2026-12-28T09:50:00Z")],NOW)["eligible_for_manual_preflight"],[])
    def test_invalid_window(self):
        self.assertIn("invalid_publication_window",codes(row(expires_at="2026-12-28T08:00:00Z")))
    def test_unapproved(self):
        self.assertIn("ready_not_approved",codes(row(approved="no")))
    def test_uncertain_before_expired(self):
        self.assertEqual(codes(row(state="uncertain",expires_at="2026-12-28T09:10:00Z")),{"attempt_or_receipt_unresolved"})
    def test_prior_attempt(self):
        self.assertIn("attempt_or_receipt_unresolved",codes(row(attempt_id="a")))
    def test_container_without_attempt(self):
        self.assertIn("attempt_or_receipt_unresolved",codes(row(container_id="a")))
    def test_receipt_complete(self):
        self.assertEqual(codes(row(state="verified",post_id="p",permalink="https://example.test/p",verified_at="2026-12-28T09:10:00Z")),set())
    def test_receipt_missing(self):
        self.assertIn("incomplete_receipt",codes(row(state="verified")))
    def test_duplicate_key(self):
        result=audit([row(),row(id="2")],NOW)
        self.assertEqual(result["duplicates"]["logical_key"]["groups"],1)
        self.assertEqual(result["eligible_for_manual_preflight"],[])
    def test_uncertain_blocks_same_account(self):
        result=audit([row(state="uncertain"),row(id="2",post_key="other")],NOW)
        self.assertEqual(result["eligible_for_manual_preflight"],[])
        self.assertIn("account_has_unresolved_control",{x["code"] for x in result["findings"]})
    def test_duplicate_receipt(self):
        a=row(state="verified",post_id="shared",permalink="https://example.test/p",verified_at="2026-12-28T09:10:00Z")
        b={**a,"id":"2","post_key":"another"}
        self.assertIn("duplicate_receipt_id",codes(a,b))
    def test_distinct_account(self):
        self.assertEqual(audit([row(),row(id="2",account="other")],NOW)["duplicates"]["logical_key"]["groups"],0)
    def test_locked_lane(self):
        self.assertIn("lane_not_available",codes(row(kind="lane",state="reserved")))
    def test_retained(self):
        self.assertIn("retained_do_not_send",codes(row(state="retained_duplicate")))
    def test_draft(self):
        self.assertIn("draft_requires_approval",codes(row(state="draft")))
    def test_unknown_state(self):
        self.assertIn("unknown_kind_or_state",codes(row(state="unexpected")))
    def test_naive_time(self):
        self.assertIsNone(instant("2026-12-28T09:35:00"))
    def test_no_payload_leak(self):
        import json
        result=audit([row(body="sensitive text",path="private path",post_key="private_key")],NOW)
        self.assertNotIn("sensitive text",json.dumps(result))
        self.assertNotIn("private path",json.dumps(result))
        self.assertNotIn("private_key",json.dumps(result))
if __name__=="__main__":
    unittest.main()
