def remove_nth_from_end(head: "ListNode | None", n: int) -> "ListNode | None":  #@1
    dummy = ListNode(0)  #@2
    dummy.next = head  #@3
    left = dummy  #@4
    right = head  #@5
    for i in range(n):  #@6
        right = right.next  #@7
    while right is not None:  #@9
        left = left.next  #@10
        right = right.next  #@11
    left.next = left.next.next  #@13
    return dummy.next  #@14

# ---- tests (not shown in the app) ----
class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next


def build(values):
    dummy = ListNode()
    tail = dummy
    for v in values:
        tail.next = ListNode(v)
        tail = tail.next
    return dummy.next


def to_list(node):
    out = []
    while node is not None:
        out.append(node.val)
        node = node.next
    return out


def build_cycle(values, pos):
    nodes = [ListNode(v) for v in values]
    for a, b in zip(nodes, nodes[1:]):
        a.next = b
    if pos >= 0:
        nodes[-1].next = nodes[pos]
    return nodes


def run(values, n):
    return to_list(remove_nth_from_end(build(values), n))


assert run([1, 2, 3, 4, 5], 2) == [1, 2, 3, 5]
assert run([4, 8, 15, 16], 4) == [8, 15, 16]
assert run([7, 3, 9, 2, 6, 1, 8], 1) == [7, 3, 9, 2, 6, 1]
assert run([1], 1) == []
for size in range(1, 8):
    for n in range(1, size + 1):
        values = list(range(size))
        assert run(values, n) == values[:size - n] + values[size - n + 1:]
