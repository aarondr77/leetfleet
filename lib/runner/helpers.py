import json
from typing import Optional, List, Any


class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next


class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


def list_to_linked_list(arr):
    if not arr:
        return None
    head = ListNode(arr[0])
    curr = head
    for val in arr[1:]:
        curr.next = ListNode(val)
        curr = curr.next
    return head


def linked_list_to_list(node):
    result = []
    while node:
        result.append(node.val)
        node = node.next
    return result


def list_to_tree(arr):
    if not arr:
        return None
    root = TreeNode(arr[0])
    queue = [root]
    i = 1
    while queue and i < len(arr):
        node = queue.pop(0)
        if i < len(arr) and arr[i] is not None:
            node.left = TreeNode(arr[i])
            queue.append(node.left)
        i += 1
        if i < len(arr) and arr[i] is not None:
            node.right = TreeNode(arr[i])
            queue.append(node.right)
        i += 1
    return root


def tree_to_list(root):
    if not root:
        return []
    result = []
    queue = [root]
    while queue:
        node = queue.pop(0)
        if node:
            result.append(node.val)
            queue.append(node.left)
            queue.append(node.right)
        else:
            result.append(None)
    while result and result[-1] is None:
        result.pop()
    return result


TREE_KEYS = {"root", "tree"}
LIST_NODE_KEYS = {"head", "l1", "l2", "list"}


def deserialize_value(key, value):
    if key in TREE_KEYS and isinstance(value, list):
        return list_to_tree(value)
    if key in LIST_NODE_KEYS and isinstance(value, list):
        return list_to_linked_list(value)
    return value


def deserialize_input(input_dict):
    return {k: deserialize_value(k, v) for k, v in input_dict.items()}


def serialize_output(value):
    if isinstance(value, TreeNode):
        return tree_to_list(value)
    if isinstance(value, ListNode):
        return linked_list_to_list(value)
    if isinstance(value, list):
        if value and isinstance(value[0], ListNode):
            return [linked_list_to_list(n) for n in value]
        if value and isinstance(value[0], TreeNode):
            return [tree_to_list(n) for n in value]
    return value


def values_equal(actual, expected):
    return json.dumps(serialize_output(actual), sort_keys=True) == json.dumps(
        expected, sort_keys=True
    )
