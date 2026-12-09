def reverse_list(head: "ListNode | None") -> "ListNode | None":  #@1
    prev = None  #@2
    curr = head  #@3
    while curr is not None:  #@4
        nxt = curr.next  #@5
        curr.next = prev  #@6
        prev = curr  #@7
        curr = nxt  #@8
    return prev  #@10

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


def run(values):
    return to_list(reverse_list(build(values)))


assert run([1, 2, 3, 4, 5]) == [5, 4, 3, 2, 1]
assert run([7, 9]) == [9, 7]
assert run([42]) == [42]
assert run([3, 8, 1, 6, 4, 9, 2]) == [2, 9, 4, 6, 1, 8, 3]
assert run([]) == []
