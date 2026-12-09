def plus_one(digits: list[int]) -> list[int]:  #@1
    for i in range(len(digits) - 1, -1, -1):  #@2
        if digits[i] < 9:  #@3
            digits[i] += 1  #@4
            return digits  #@5
        digits[i] = 0  #@7
    result = [0] * (len(digits) + 1)  #@9
    result[0] = 1  #@10
    return result  #@11

# ---- tests (not shown in the app) ----
assert plus_one([1, 2, 9, 9]) == [1, 3, 0, 0]
assert plus_one([1, 2, 3]) == [1, 2, 4]
assert plus_one([9, 9, 9]) == [1, 0, 0, 0]
assert plus_one([0]) == [1]
assert plus_one([9]) == [1, 0]
for x in range(0, 1200):
    assert plus_one([int(ch) for ch in str(x)]) == [int(ch) for ch in str(x + 1)]
