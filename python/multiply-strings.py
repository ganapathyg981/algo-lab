def multiply(num1: str, num2: str) -> str:  #@1
    if num1 == "0" or num2 == "0":  #@2
        return "0"  #@2
    m, n = len(num1), len(num2)  #@3
    res = [0] * (m + n)  #@4
    for i in range(m - 1, -1, -1):  #@5
        for j in range(n - 1, -1, -1):  #@6
            a = int(num1[i])  #@7
            b = int(num2[j])  #@8
            total = a * b + res[i + j + 1]  #@9
            res[i + j + 1] = total % 10  #@10
            res[i + j] += total // 10  #@11
    pieces = []  #@14
    for d in res:  #@15
        if pieces or d != 0:  #@16
            pieces.append(str(d))  #@16
    return "".join(pieces)  #@18

# ---- tests (not shown in the app) ----
import random

assert multiply("123", "456") == "56088"
assert multiply("99", "99") == "9801"
assert multiply("2", "3") == "6"
assert multiply("408", "0") == "0"
assert multiply("0", "0") == "0"
assert multiply("1", "1") == "1"
random.seed(2)
for _ in range(300):
    x = random.randint(0, 10 ** random.randint(1, 12))
    y = random.randint(0, 10 ** random.randint(1, 12))
    assert multiply(str(x), str(y)) == str(x * y)
