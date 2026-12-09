def is_n_straight_hand(hand: list[int], group_size: int) -> bool:  #@1
    if len(hand) % group_size != 0:  #@2
        return False  #@2
    count = {}  # card -> how many copies are left  #@3
    for card in hand:  #@4
        count[card] = count.get(card, 0) + 1  #@5
    while count:  #@7
        first = min(count)  # smallest card left (TreeMap.firstKey in Java)  #@8
        for c in range(first, first + group_size):  #@9
            if c not in count:  #@10
                return False  #@10
            if count[c] == 1:  #@11
                del count[c]  #@11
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
