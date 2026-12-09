count = 0  #@1
ans = ""  #@2


def get_happy_string(n: int, k: int) -> str:  #@4
    global count, ans
    count, ans = 0, ""  # start fresh on every call
    dfs([], n, k)  #@5
    return ans  #@6


def dfs(cur: list[str], n: int, k: int) -> bool:  #@9
    global count, ans
    if len(cur) == n:  # a full string  #@10
        count += 1  #@11
        if count == k:  #@12
            ans = "".join(cur)  #@12
        return count == k  #@13
    for ch in "abc":  #@15
        length = len(cur)  #@16
        if length > 0 and cur[length - 1] == ch:  #@17
            continue  # same as last letter  #@18
        cur.append(ch)  # choose  #@19
        if dfs(cur, n, k):  # found: stop  #@20
            return True  #@20
        cur.pop()  # undo  #@21
    return False  #@23

# ---- tests (not shown in the app) ----
assert get_happy_string(3, 9) == "cab"
assert get_happy_string(2, 4) == "bc"
assert get_happy_string(1, 3) == "c"
assert get_happy_string(2, 7) == ""
assert get_happy_string(1, 4) == ""

import itertools

for size in range(1, 6):
    happy = ["".join(p) for p in itertools.product("abc", repeat=size)
             if all(p[i] != p[i + 1] for i in range(size - 1))]
    for kk in range(1, len(happy) + 3):
        want = happy[kk - 1] if kk <= len(happy) else ""
        assert get_happy_string(size, kk) == want
