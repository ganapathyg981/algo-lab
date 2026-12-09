def eval_rpn(tokens: list[str]) -> int:  #@1
    stack = []  #@2
    for t in tokens:  #@3
        if t in ("+", "-", "*", "/"):  #@4
            b = stack.pop()  #@5
            a = stack.pop()  #@6
            if t == "+":  #@7
                stack.append(a + b)  #@7
            elif t == "-":  #@8
                stack.append(a - b)  #@8
            elif t == "*":  #@9
                stack.append(a * b)  #@9
            else:  #@10
                stack.append(int(a / b))  # division cuts toward zero  #@10
        else:  #@11
            stack.append(int(t))  #@12
    return stack.pop()  #@15

# ---- tests (not shown in the app) ----
assert eval_rpn("2,1,+,3,*".split(",")) == 9
assert eval_rpn("4,13,5,/,+".split(",")) == 6
assert eval_rpn("10,6,9,3,+,-11,*,/,*,17,+,5,+".split(",")) == 22
assert eval_rpn("-7,2,/".split(",")) == -3
assert eval_rpn(["42"]) == 42
assert eval_rpn(["7", "-2", "/"]) == -3
assert eval_rpn(["5", "8", "-"]) == -3
