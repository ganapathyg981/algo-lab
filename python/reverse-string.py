def reverse_string(s: list[str]) -> None:  #@1
    l, r = 0, len(s) - 1  #@2
    while l < r:  #@3
        s[l], s[r] = s[r], s[l]  #@4,5,6
        l += 1  #@7
        r -= 1  #@8

# ---- tests (not shown in the app) ----
def _run(text):
    s = list(text)
    reverse_string(s)
    return "".join(s)


assert _run("hello") == "olleh"
assert _run("Hannah") == "hannaH"
assert _run("algorithm") == "mhtirogla"
assert _run("a") == "a"
assert _run("") == ""
assert _run("ab") == "ba"
