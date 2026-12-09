import heapq


def merge_k_lists(lists: list["ListNode | None"]) -> "ListNode | None":  #@1
    # entries are (val, order, node): order breaks ties so nodes are never compared
    heap = []  #@2
    order = 0
    for head in lists:  #@3
        if head is not None:  #@4
            heapq.heappush(heap, (head.val, order, head))  #@4
            order += 1
    dummy = ListNode(0)  #@5
    tail = dummy  #@5
    while heap:  #@6
        node = heapq.heappop(heap)[2]  #@7
        tail.next = node  #@8
        tail = node  #@9
        if node.next is not None:  #@10
            heapq.heappush(heap, (node.next.val, order, node.next))  #@10
            order += 1
    return dummy.next  #@12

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


def run(lists):
    return to_list(merge_k_lists([build(x) for x in lists]))


assert run([[1, 4, 5], [1, 3, 4], [2, 6]]) == [1, 1, 2, 3, 4, 4, 5, 6]
assert run([[2, 7], [], [1, 3, 9]]) == [1, 2, 3, 7, 9]
assert run([[3, 8], [1, 6], [5], [0, 9, 9]]) == [0, 1, 3, 5, 6, 8, 9, 9]
assert merge_k_lists([None, None]) is None
assert merge_k_lists([]) is None

random.seed(17)
for _ in range(200):
    lists = [sorted(random.randint(0, 9) for _ in range(random.randint(0, 5)))
             for _ in range(random.randint(0, 5))]
    assert run(lists) == sorted(v for x in lists for v in x)
