def min_add_to_make_valid(s: str) -> int:  #@1
    open_count = 0  # '(' still waiting for a ')'  #@2
    add = 0  # brackets we must insert  #@3
    for c in s:  #@4
        if c == "(":  #@5
            open_count += 1  #@6
        elif open_count > 0:  #@7
            open_count -= 1  # pairs with a waiting '('  #@8
        else:  #@9
            add += 1  # nothing to pair with  #@10
    return add + open_count  #@13

# ---- tests (not shown in the app) ----
assert min_add_to_make_valid("())(()(") == 3
assert min_add_to_make_valid("()))((") == 4
assert min_add_to_make_valid("(((") == 3
assert min_add_to_make_valid("(()())") == 0
assert min_add_to_make_valid("") == 0
assert min_add_to_make_valid(")") == 1
