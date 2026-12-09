def find_maximum_xor(nums: list[int]) -> int:  #@1
    BITS = 4   # enough for 0..15; real code uses 31  #@2
    root = TrieNode()   # has next[0], next[1]  #@3
    for x in nums:  #@4
        node = root  #@5
        for b in range(BITS - 1, -1, -1):  #@6
            bit = (x >> b) & 1  #@7
            if node.next[bit] is None:  #@8
                node.next[bit] = TrieNode()  #@9
            node = node.next[bit]  #@10
    best = 0  #@13
    for x in nums:  #@14
        node = root  #@15
        cur = 0  #@16
        for b in range(BITS - 1, -1, -1):  #@17
            bit = (x >> b) & 1  #@18
            want = 1 - bit  #@19
            if node.next[want] is not None:  #@20
                cur = cur | (1 << b)  #@21
                node = node.next[want]  #@22
            else:  #@23
                node = node.next[bit]  #@24
        best = max(best, cur)  #@27
    return best  #@29

# ---- tests (not shown in the app) ----
class TrieNode:
    def __init__(self):
        self.next = [None, None]   # child for bit 0, child for bit 1


assert find_maximum_xor([3, 10, 5, 2, 8]) == 15
assert find_maximum_xor([8, 10, 12, 14]) == 6
assert find_maximum_xor([5, 5]) == 0
assert find_maximum_xor([7]) == 0
assert find_maximum_xor([0, 15]) == 15
assert find_maximum_xor([]) == 0

import random

for _ in range(300):
    nums = [random.randint(0, 15) for _ in range(random.randint(1, 8))]
    assert find_maximum_xor(nums) == max(a ^ b for a in nums for b in nums)
