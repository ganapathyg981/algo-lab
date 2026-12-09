def lemonade_change(bills: list[int]) -> bool:  #@1
    five = 0  #@2
    ten = 0  #@2
    for bill in bills:  #@3
        if bill == 5:  #@4
            five += 1  #@5
        elif bill == 10:  #@6
            if five == 0:  #@7
                return False  #@7
            five -= 1  #@8
            ten += 1  #@8
        else:  #@9
            if ten > 0 and five > 0:  #@10
                ten -= 1  #@10
                five -= 1  #@10
            elif five >= 3:  #@11
                five -= 3  #@11
            else:  #@12
                return False  #@12
    return True  #@15

# ---- tests (not shown in the app) ----
assert lemonade_change([5, 5, 5, 10, 20]) is True
assert lemonade_change([5, 5, 10, 10, 20]) is False
assert lemonade_change([5, 5, 5, 5, 20, 10]) is True
assert lemonade_change([10, 5]) is False
assert lemonade_change([]) is True
assert lemonade_change([20]) is False
