def simplify_path(path: str) -> str:  #@1
    stack = []  #@2
    for part in path.split("/"):  #@3
        if part == "" or part == ".":  #@4
            continue  #@4
        if part == "..":  #@5
            if stack:  #@6
                stack.pop()  #@6
        else:  #@7
            stack.append(part)  #@8
    sb = ""  #@11
    for d in reversed(stack):  # from the top of the stack down  #@12
        sb = "/" + d + sb  #@12
    return "/" if len(sb) == 0 else sb  #@13

# ---- tests (not shown in the app) ----
assert simplify_path("/home//foo/./bar/../baz/") == "/home/foo/baz"
assert simplify_path("/a/./b/../../c/") == "/c"
assert simplify_path("/../") == "/"
assert simplify_path("/.../a/..b/../c.txt") == "/.../a/c.txt"
assert simplify_path("/") == "/"
assert simplify_path("/a/b/c") == "/a/b/c"

import posixpath
import random

for _ in range(300):
    _p = "/" + "/".join(random.choice(["a", "b", ".", "..", "", "..."])
                        for _ in range(random.randint(0, 8)))
    assert simplify_path(_p) == posixpath.normpath(_p).replace("//", "/"), _p
