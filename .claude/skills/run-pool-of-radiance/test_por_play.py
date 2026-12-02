"""Offline tests for the pure parts of por_play (no emulator needed): python -m unittest test_por_play"""
import time
import unittest
from unittest import mock

import por_play as pp


class Parsing(unittest.TestCase):
    def test_words_and_encounter(self):
        self.assertTrue(pp.is_encounter("{COMBAT}WAIT FLEE ADVANCE"))
        self.assertTrue(pp.is_encounter("COMBAT {WAIT}FLEE PARLAY"))
        self.assertFalse(pp.is_encounter("{MOVE}VIEW CAST AREA ENCAMP SEARCH LOOK"))

    def test_treasure(self):
        self.assertTrue(pp.is_treasure("{VIEW}TAKE POOL SHARE EXIT"))

    def test_move_mode_blink(self):
        self.assertTrue(pp.in_move_mode("MOVE/ATTACK, MOVE LEFT = 9"))
        self.assertTrue(pp.in_move_mode("MOVE VIEW AIM USE CAST TURN QUICK DONE"))  # unlit copy
        self.assertFalse(pp.in_move_mode("{MOVE}VIEW AIM USE CAST TURN QUICK DONE"))
        self.assertFalse(pp.in_move_mode("MOVE VIEW AIM USE CAST {TURN}QUICK DONE"))

    def test_book_rows(self):
        t = "\n".join(["@[[[[@", "$ KAEL'S SPELLS   $", "${1ST LEVEL}   $",
                       "$  {SLEEP}      $", "$  EXIT         $", "@[[[[[[[[@", "SPELL:"])
        self.assertEqual(pp.book_rows(t),
                         [("KAEL'S SPELLS", False), ("1ST LEVEL", True), ("SLEEP", True), ("EXIT", False)])
        money = "\n".join(["@[[@", "$ {SILVER}  5     $", "$ COPPER   308  $", "@[[@", "x"])
        self.assertEqual(pp.book_rows(money), [("SILVER 5", True), ("COPPER 308", False)])

    def test_decode_name(self):
        self.assertEqual(pp.decode_name(b"KAEL\x00\x00"), "KAEL")
        self.assertEqual(pp.decode_name(bytes([11, 1, 5, 12, 0])), "KAEL")   # screen codes


class Geometry(unittest.TestCase):
    def test_dist(self):
        self.assertEqual(pp.dist((0, 0), (12, 5)), 14)   # the FAQ's example
        self.assertEqual(pp.dist((3, 3), (3, 3)), 0)

    def test_best_area_picks_the_crowd(self):
        mons = [(8, 5, 20, 10), (9, 5, 21, 10), (10, 5, 21, 11), (11, 5, 5, 5)]
        hits, c = pp.best_area((25, 10), mons, 7)
        self.assertEqual(hits, 3)
        self.assertTrue(abs(c[0] - 21) <= 1 and abs(c[1] - 10) <= 1)

    def test_best_area_avoids_friends(self):
        mons = [(8, 5, 20, 10), (9, 5, 21, 10)]
        hits, c = pp.best_area((25, 10), mons, 7, avoid=[(21, 11)])
        self.assertNotEqual(c, None)
        self.assertFalse(abs(c[0] - 21) <= 1 and abs(c[1] - 11) <= 1)

    def test_out_of_range(self):
        self.assertEqual(pp.best_area((40, 10), [(8, 5, 20, 10)], 7), (0, None))


class Watchdog(unittest.TestCase):
    def test_stall(self):
        with mock.patch.object(pp.time, "time", side_effect=[0, 1, 7]):
            w = pp.Watch("t", limit=100, stall=5)
            w.check("a")
            with self.assertRaises(pp.Stalled):
                w.check("a")

    def test_change_resets_stall(self):
        with mock.patch.object(pp.time, "time", side_effect=[0, 4, 8, 12, 16]):
            w = pp.Watch("t", limit=100, stall=5)
            w.check("a"); w.check("b"); w.check("c"); w.check("d")

    def test_limit(self):
        with mock.patch.object(pp.time, "time", side_effect=[0, 50, 70, 101]):
            w = pp.Watch("t", limit=100, stall=60)
            w.check("a"); w.check("b")
            with self.assertRaises(pp.Stalled):
                w.check("c")


if __name__ == "__main__":
    unittest.main()
