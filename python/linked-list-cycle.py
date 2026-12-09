def has_cycle(head: "ListNode | None") -> bool:  #@1
    slow = head  #@2
    fast = head  #@3
    while fast is not None and fast.next is not None:  #@4
        slow = slow.next  #@5
        fast = fast.next.next  #@6
        if slow is fast:  #@7
            return True  #@7
    return False  #@9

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


assert has_cycle(build_cycle([3, 2, 0, -4], 1)[0]) is True
assert has_cycle(build_cycle([1, 2, 3, 4, 5], -1)[0]) is False
assert has_cycle(build_cycle([1, 2, 3, 4, 5, 6, 7, 8], 4)[0]) is True
assert has_cycle(build_cycle([1], -1)[0]) is False
assert has_cycle(build_cycle([1], 0)[0]) is True
assert has_cycle(None) is False
for n in range(1, 9):
    for pos in range(-1, n):
        assert has_cycle(build_cycle(list(range(n)), pos)[0]) is (pos >= 0)
