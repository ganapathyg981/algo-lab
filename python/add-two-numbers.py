def add_two_numbers(l1: "ListNode | None", l2: "ListNode | None") -> "ListNode | None":  #@1
    dummy = ListNode(0)  #@2
    tail = dummy  #@3
    carry = 0  #@4
    while l1 is not None or l2 is not None or carry != 0:  #@5
        total = carry  #@6
        if l1 is not None:  #@7
            total += l1.val  #@7
            l1 = l1.next  #@7
        if l2 is not None:  #@8
            total += l2.val  #@8
            l2 = l2.next  #@8
        carry = total // 10  #@9
        tail.next = ListNode(total % 10)  #@10
        tail = tail.next  #@11
    return dummy.next  #@13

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


import random


def run(a, b):
    return to_list(add_two_numbers(build(a), build(b)))


assert run([2, 4, 3], [5, 6, 4]) == [7, 0, 8]
assert run([9, 9, 9, 9], [9, 9]) == [8, 9, 0, 0, 1]
assert run([0], [0]) == [0]
assert run([8, 1], [5, 2, 7, 3, 1]) == [3, 4, 7, 3, 1]
assert run([5], [5]) == [0, 1]

random.seed(13)
for _ in range(300):
    x, y = random.randint(0, 10 ** 6), random.randint(0, 10 ** 6)
    digits = lambda v: [int(c) for c in reversed(str(v))]
    assert run(digits(x), digits(y)) == digits(x + y)
