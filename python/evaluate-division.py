def calc_equation(equations: list[list[str]], values: list[float],  #@3
                  queries: list[list[str]]) -> list[float]:  #@4
    adj: dict[str, dict[str, float]] = {}  #@1

    def dfs(cur: str, dst: str, seen: set[str]) -> float:  #@24
        if cur == dst:  #@25
            return 1  #@25
        seen.add(cur)  #@26
        for nxt in adj[cur]:  #@27
            if nxt in seen:  #@28
                continue  #@28
            rest = dfs(nxt, dst, seen)  #@29
            if rest != -1:  #@30
                return adj[cur][nxt] * rest  #@31
        return -1  #@33

    for i in range(len(values)):  #@5
        a = equations[i][0]  #@6
        b = equations[i][1]  #@7
        adj.setdefault(a, {})[b] = values[i]  #@8,9
        adj.setdefault(b, {})[a] = 1 / values[i]  #@10,11
    res = [0.0] * len(queries)  #@13
    for i in range(len(res)):  #@14
        src = queries[i][0]  #@15
        dst = queries[i][1]  #@16
        if src not in adj or dst not in adj:  #@17
            res[i] = -1  #@18
        else:
            res[i] = dfs(src, dst, set())  #@19
    return res  #@21

# ---- tests (not shown in the app) ----
def _check(equations, values, queries, want):
    got = calc_equation(equations, values, queries)
    assert len(got) == len(want)
    for g, w in zip(got, want):
        assert abs(g - w) < 1e-9, (got, want)


_check([["a", "b"], ["b", "c"]], [2, 4],
       [["a", "c"], ["c", "a"], ["a", "e"], ["a", "a"]], [8, 0.125, -1, 1])
_check([["a", "b"], ["a", "c"], ["c", "d"]], [2, 5, 4], [["a", "d"], ["d", "b"]], [20, 0.1])
_check([["a", "b"], ["c", "d"]], [2, 4], [["a", "d"], ["b", "a"], ["x", "x"]], [-1, 0.5, -1])
_check([["a", "b"]], [0.5], [["a", "a"], ["b", "a"]], [1, 2])
_check([], [], [["a", "a"]], [-1])
