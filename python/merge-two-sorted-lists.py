def merge_two_lists(list1: "ListNode | None", list2: "ListNode | None") -> "ListNode | None":  #@1
    dummy = ListNode(0)  #@2
    tail = dummy  #@3
    while list1 is not None and list2 is not None:  #@4
        if list1.val <= list2.val:  #@5
            tail.next = list1  #@6
            list1 = list1.next  #@7
        else:  #@8
            tail.next = list2  #@9
            list2 = list2.next  #@10
        tail = tail.next  #@12
    if list1 is not None:  #@14
        tail.next = list1  #@14
    else:  #@15
        tail.next = list2  #@15
    return dummy.next  #@16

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
    return to_list(merge_two_lists(build(a), build(b)))


assert run([1, 2, 4], [1, 3, 4]) == [1, 1, 2, 3, 4, 4]
assert run([2, 5], [1, 3, 6, 8, 9]) == [1, 2, 3, 5, 6, 8, 9]
assert run([], [0, 7]) == [0, 7]
assert run([1, 4, 6, 9, 12], [2, 3, 7, 10, 11, 15]) == [1, 2, 3, 4, 6, 7, 9, 10, 11, 12, 15]
assert run([], []) == []

random.seed(18)
for _ in range(200):
    a = sorted(random.randint(0, 9) for _ in range(random.randint(0, 6)))
    b = sorted(random.randint(0, 9) for _ in range(random.randint(0, 6)))
    assert run(a, b) == sorted(a + b)
