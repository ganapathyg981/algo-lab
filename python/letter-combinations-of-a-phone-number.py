KEYS = ["", "", "abc", "def", "ghi",  #@1
        "jkl", "mno", "pqrs", "tuv", "wxyz"]  #@2
res = []  #@3


def letter_combinations(digits: str) -> list[str]:  #@5
    global res
    res = []  # start fresh on every call
    if not digits:  #@6
        return res  #@6
    backtrack(digits, 0, [])  #@7
    return res  #@8


def backtrack(digits: str, i: int, cur: list[str]) -> None:  #@11,12
    if i == len(digits):  #@13
        res.append("".join(cur))  #@14
        return  #@15
    letters = KEYS[int(digits[i])]  #@17
    for c in letters:  #@18
        cur.append(c)  # choose  #@19
        backtrack(digits, i + 1, cur)  # explore  #@20
        cur.pop()  # undo  #@21

# ---- tests (not shown in the app) ----
assert letter_combinations("23") == ["ad", "ae", "af", "bd", "be", "bf", "cd", "ce", "cf"]
assert letter_combinations("234") == (
    "adg adh adi aeg aeh aei afg afh afi bdg bdh bdi beg beh bei bfg bfh bfi "
    "cdg cdh cdi ceg ceh cei cfg cfh cfi").split()
assert letter_combinations("7") == ["p", "q", "r", "s"]
assert letter_combinations("") == []
assert len(letter_combinations("79")) == 16

import itertools

for digs in ["2", "29", "345", "7986"]:
    want = ["".join(p) for p in itertools.product(*(KEYS[int(d)] for d in digs))]
    assert letter_combinations(digs) == want
