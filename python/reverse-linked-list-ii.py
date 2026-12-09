def reverse_between(head: "ListNode | None", left: int, right: int) -> "ListNode | None":  #@1
    dummy = ListNode(0, head)  #@2
    left_prev, curr = dummy, head  #@3
    for i in range(left - 1):  #@4
        left_prev = curr  #@5
        curr = curr.next  #@6
    prev = None  #@8
    for i in range(right - left + 1):  #@9
        nxt = curr.next  #@10
        curr.next = prev  #@11
        prev = curr  #@12
        curr = nxt  #@13
    left_prev.next.next = curr  #@15
    left_prev.next = prev  #@16
    return dummy.next  #@17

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


def run(values, left, right):
    return to_list(reverse_between(build(values), left, right))


assert run([1, 2, 3, 4, 5], 2, 4) == [1, 4, 3, 2, 5]
assert run([3, 8, 1, 6], 1, 3) == [1, 8, 3, 6]
assert run([5, 7, 9], 2, 2) == [5, 7, 9]
assert run([4, 2, 9, 6, 1, 7], 1, 6) == [7, 1, 6, 9, 2, 4]
assert run([1], 1, 1) == [1]
for n in range(1, 8):
    for left in range(1, n + 1):
        for right in range(left, n + 1):
            v = list(range(n))
            assert run(v, left, right) == v[:left - 1] + v[left - 1:right][::-1] + v[right:]
