copies = {}  # old -> copy  #@1


def clone_graph(node: "Node | None") -> "Node | None":  #@3
    if node is None:  #@4
        return None  #@4
    if node in copies:  #@5
        return copies[node]  # reuse the copy  #@6
    copy = Node(node.val)  #@7
    copies[node] = copy  # store BEFORE going deeper  #@8
    for nb in node.neighbors:  #@9
        copy.neighbors.append(clone_graph(nb))  #@10
    return copy  #@11

# ---- tests (not shown in the app) ----
class Node:
    def __init__(self, val):
        self.val = val
        self.neighbors = []


def _build(adj):
    nodes = {v: Node(v) for v in adj}
    for v, nbs in adj.items():
        nodes[v].neighbors = [nodes[w] for w in nbs]
    return nodes


def _check(adj, start):
    copies.clear()
    originals = _build(adj)
    root = clone_graph(originals[start])
    assert root.val == start
    old_ids = {id(x) for x in originals.values()}
    seen = {}
    stack = [root]
    while stack:
        cur = stack.pop()
        if cur.val in seen:
            assert seen[cur.val] is cur
            continue
        seen[cur.val] = cur
        assert id(cur) not in old_ids
        assert [x.val for x in cur.neighbors] == adj[cur.val]
        stack.extend(cur.neighbors)
    assert len(seen) == len(adj)
    edges = sum(len(x.neighbors) for x in seen.values()) // 2
    return len(seen), edges


assert _check({1: [2, 4], 2: [1, 3], 3: [2, 4], 4: [1, 3]}, 1) == (4, 4)
assert _check({1: [2, 3], 2: [1, 3, 4], 3: [1, 2], 4: [2, 5], 5: [4]}, 1) == (5, 5)
assert _check({1: []}, 1) == (1, 0)
copies.clear()
assert clone_graph(None) is None
