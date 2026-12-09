def middle_node(head: "ListNode | None") -> "ListNode | None":  #@1
    slow = head  #@2
    fast = head  #@3
    while fast is not None and fast.next is not None:  #@4
        slow = slow.next  #@5
        fast = fast.next.next  #@6
    return slow  #@8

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


assert middle_node(build([1, 2, 3, 4, 5])).val == 3
assert middle_node(build([1, 2, 3, 4, 5, 6])).val == 4
assert middle_node(build([7])).val == 7
assert middle_node(build([10, 20, 30, 40, 50, 60, 70, 80, 90])).val == 50
assert middle_node(None) is None
for n in range(1, 12):
    assert middle_node(build(list(range(n)))).val == n // 2
