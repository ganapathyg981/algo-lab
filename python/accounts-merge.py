def accounts_merge(accounts: list[list[str]]) -> list[list[str]]:  #@1,2
    n = len(accounts)  #@3
    parent = list(range(n))  #@4,5
    owner = {}  # email -> first account that had it  #@6
    for i in range(n):  #@7
        for j in range(1, len(accounts[i])):  #@8
            email = accounts[i][j]  #@9
            if email in owner:  #@10
                union(parent, i, owner[email])  #@11
            else:
                owner[email] = i  #@12
    groups = {}  #@15
    for email in owner:  #@16
        root = find(parent, owner[email])  #@17
        if root not in groups:  #@18
            groups[root] = []  #@18
        groups[root].append(email)  #@19
    res = []  #@21
    for root in groups:  #@22
        emails = groups[root]  #@23
        emails.sort()  #@24
        emails.insert(0, accounts[root][0])  #@25
        res.append(emails)  #@26
    return res  #@28


def find(parent: list[int], x: int) -> int:  #@30
    while parent[x] != x:  #@31
        x = parent[x]  #@31
    return x  #@32


def union(parent: list[int], a: int, b: int) -> None:  #@34
    parent[find(parent, a)] = find(parent, b)  #@35

# ---- tests (not shown in the app) ----
def _check(accounts, want):
    assert sorted(accounts_merge(accounts)) == sorted(want)

_check([["Al", "a@x", "b@x"], ["Bo", "e@x"], ["Al", "c@x", "d@x"], ["Al", "b@x", "c@x"]],
       [["Al", "a@x", "b@x", "c@x", "d@x"], ["Bo", "e@x"]])
_check([["Cy", "a@x"], ["Cy", "b@x"], ["Cy", "a@x", "b@x"], ["Cy", "b@x", "c@x"]],
       [["Cy", "a@x", "b@x", "c@x"]])
_check([["Al", "a@x"], ["Al", "b@x"], ["Bo", "c@x", "d@x"]],
       [["Al", "a@x"], ["Al", "b@x"], ["Bo", "c@x", "d@x"]])
_check([["Di", "z@x", "a@x"]], [["Di", "a@x", "z@x"]])
_check([], [])
_check([["Ed", "a@x", "a@x"]], [["Ed", "a@x"]])
