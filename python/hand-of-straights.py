import heapq


def is_n_straight_hand(hand: list[int], group_size: int) -> bool:  #@1
    if len(hand) % group_size != 0:  #@2
        return False  #@2
    count = {}  # card -> how many copies are left  #@3
    heap = []  # min-heap of the different cards: heap[0] is the smallest  #@3
    for card in hand:  #@4
        if card not in count:  #@5
            heapq.heappush(heap, card)  #@5
        count[card] = count.get(card, 0) + 1  #@5
    while count:  #@7
        first = heap[0]  # smallest card left  #@8
        for c in range(first, first + group_size):  #@9
            if c not in count:  #@10
                return False  #@10
            if count[c] == 1:  #@11
                del count[c]  #@11
                if c == heap[0]:  #@11
                    heapq.heappop(heap)  #@11
            else:  #@12
                count[c] -= 1  #@12
    return True  #@15

# ---- tests (not shown in the app) ----
assert is_n_straight_hand([1, 2, 3, 6, 2, 3, 4, 7, 8], 3) is True
assert is_n_straight_hand([1, 2, 2, 3, 4, 4], 3) is False
assert is_n_straight_hand([5, 6, 5, 6, 8, 9, 8, 9], 2) is True
assert is_n_straight_hand([1, 2, 3, 4, 5], 4) is False
assert is_n_straight_hand([4], 1) is True
assert is_n_straight_hand([1, 1, 2, 2], 2) is True
assert is_n_straight_hand([1, 1, 2, 3, 4, 5], 3) is False
assert is_n_straight_hand([3, 1, 2, 2, 4, 3], 3) is True


def _brute(hand, group_size):
    """The same greedy, written the slow and obvious way on a plain list."""
    if len(hand) % group_size != 0:
        return False
    rest = list(hand)
    while rest:
        first = min(rest)
        for c in range(first, first + group_size):
            if c not in rest:
                return False
            rest.remove(c)
    return True


def _any_split(hand, group_size):
    """No greedy at all: try every card as the start of the group that holds hand[0]."""
    if len(hand) % group_size != 0:
        return False
    if not hand:
        return True
    x = hand[0]
    for first in range(x - group_size + 1, x + 1):
        rest = list(hand)
        ok = True
        for c in range(first, first + group_size):
            if c in rest:
                rest.remove(c)
            else:
                ok = False
                break
        if ok and _any_split(rest, group_size):
            return True
    return False


import random
random.seed(7)
for _ in range(3000):
    g = random.randint(1, 4)
    n = random.randint(1, 12)
    if random.random() < 0.8:
        n = g * random.randint(1, 3)
    hand = [random.randint(0, 7) for _ in range(n)]
    got = is_n_straight_hand(hand, g)
    assert got == _brute(hand, g), (hand, g)
    assert got == _any_split(hand, g), (hand, g)
