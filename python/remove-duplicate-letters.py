def remove_duplicate_letters(s: str) -> str:  #@1
    last = [0] * 26  #@2
    for i in range(len(s)):  #@3
        last[ord(s[i]) - ord("a")] = i  #@4
    in_stack = [False] * 26  #@6
    stack = []  #@7
    for i in range(len(s)):  #@8
        ch = s[i]  #@9
        if in_stack[ord(ch) - ord("a")]:  #@10
            continue  #@10
        while len(stack) > 0:  #@11
            top = stack[-1]  #@12
            if top < ch or last[ord(top) - ord("a")] < i:  #@13
                break  #@13
            stack.pop()  #@14
            in_stack[ord(top) - ord("a")] = False  #@15
        stack.append(ch)  #@17
        in_stack[ord(ch) - ord("a")] = True  #@18
    return "".join(stack)  #@20

# ---- tests (not shown in the app) ----
assert remove_duplicate_letters("cbacdcbc") == "acdb"
assert remove_duplicate_letters("bcabc") == "abc"
assert remove_duplicate_letters("abc") == "abc"
assert remove_duplicate_letters("aaaa") == "a"
assert remove_duplicate_letters("") == ""

import random
from itertools import combinations


def _brute(s):
    need = len(set(s))
    best = None
    for idx in combinations(range(len(s)), need):
        t = "".join(s[i] for i in idx)
        if len(set(t)) == need and (best is None or t < best):
            best = t
    return best or ""


random.seed(10)
for _ in range(300):
    t = "".join(random.choice("abcd") for _ in range(random.randint(1, 9)))
    assert remove_duplicate_letters(t) == _brute(t)
