def is_valid(s: str) -> bool:  #@1
    stack = []  #@2
    for i in range(len(s)):  #@3
        c = s[i]  #@4
        if c == "(" or c == "[" or c == "{":  #@5
            stack.append(c)  #@6
            continue  #@7
        if not stack:  #@9
            return False  #@9
        open_ch = stack.pop()  #@10
        if c == ")" and open_ch != "(":  #@11
            return False  #@11
        if c == "]" and open_ch != "[":  #@12
            return False  #@12
        if c == "}" and open_ch != "{":  #@13
            return False  #@13
    return not stack  #@15

# ---- tests (not shown in the app) ----
assert is_valid("{[()]}()") is True
assert is_valid("([)]") is False
assert is_valid("(((") is False
assert is_valid("())") is False
assert is_valid("") is True
assert is_valid("]") is False

import random


def _brute(s):
    prev = None
    while s != prev:
        prev = s
        s = s.replace("()", "").replace("[]", "").replace("{}", "")
    return s == ""


for _ in range(500):
    _s = "".join(random.choice("()[]{}") for _ in range(random.randint(0, 8)))
    assert is_valid(_s) == _brute(_s)
