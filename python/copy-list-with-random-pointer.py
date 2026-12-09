def copy_random_list(head: "Node | None") -> "Node | None":  #@1
    old_to_new = {}  #@2
    cur = head  #@3
    while cur is not None:  #@4
        old_to_new[cur] = Node(cur.val)  #@5
        cur = cur.next  #@6
    cur = head  #@8
    while cur is not None:  #@9
        copy = old_to_new[cur]  #@10
        copy.next = old_to_new.get(cur.next)  # None when there is no next  #@11
        copy.random = old_to_new.get(cur.random)  #@12
        cur = cur.next  #@13
    return old_to_new.get(head)  #@15

# ---- tests (not shown in the app) ----
class Node:
    def __init__(self, val):
        self.val = val
        self.next = None
        self.random = None


def check(values, random_idx):
    nodes = [Node(v) for v in values]
    for a, b in zip(nodes, nodes[1:]):
        a.next = b
    for node, r in zip(nodes, random_idx):
        node.random = nodes[r] if r >= 0 else None
    copy = copy_random_list(nodes[0] if nodes else None)
    copies = []
    while copy is not None:
        copies.append(copy)
        copy = copy.next
    assert [c.val for c in copies] == values
    assert not set(map(id, copies)) & set(map(id, nodes))  # fully separate
    for c, r in zip(copies, random_idx):
        assert c.random is (copies[r] if r >= 0 else None)


check([7, 13, 11, 10, 1], [-1, 0, 4, 2, 0])
check([1, 2], [1, 1])
check([3, 5, 8], [-1, -1, -1])
check([9], [0])
check([], [])
