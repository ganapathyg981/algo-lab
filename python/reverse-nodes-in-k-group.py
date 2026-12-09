def reverse_k_group(head: "ListNode | None", k: int) -> "ListNode | None":  #@1
    dummy = ListNode(0, head)  #@2
    group_prev = dummy  #@3
    while True:  #@4
        kth = group_prev  #@5
        i = 0  #@6
        while i < k and kth is not None:  #@6
            kth = kth.next  #@6
            i += 1  #@6
        if kth is None:  #@7
            break  #@7
        group_next = kth.next  #@8
        prev, curr = group_next, group_prev.next  #@9
        while curr is not group_next:  #@10
            nxt = curr.next  #@11
            curr.next = prev  #@12
            prev = curr  #@13
            curr = nxt  #@14
        first = group_prev.next  #@16
        group_prev.next = kth  #@17
        group_prev = first  #@18
    return dummy.next  #@20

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


def run(values, k):
    return to_list(reverse_k_group(build(values), k))


assert run([1, 2, 3, 4, 5], 2) == [2, 1, 4, 3, 5]
assert run([1, 2, 3, 4, 5], 3) == [3, 2, 1, 4, 5]
assert run([4, 8, 1, 9, 6, 2], 3) == [1, 8, 4, 2, 6, 9]
assert run([7, 3, 5], 1) == [7, 3, 5]
assert run([], 2) == []
for n in range(0, 10):
    for k in range(1, 6):
        v = list(range(n))
        want = []
        for i in range(0, n, k):
            chunk = v[i:i + k]
            want += chunk[::-1] if len(chunk) == k else chunk
        assert run(v, k) == want
