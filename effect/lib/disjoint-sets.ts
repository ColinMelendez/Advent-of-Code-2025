/**
 * A Disjoint Sets (Union-Find) data structure that additionally tracks parent-child relationships
 * to enable efficient enumeration of set members based on find operations.
 *
 * The tracking of child relationships comes with the tradeoff of increased space usage and
 * operational overhead, but it does not change the fundamental time or storage complexity of the
 * classic Union-Find algorithms.
 *
 * Implementation features path compression on find operations, union by rank, and non-recursive algorithms.
 */
export class DisjointSets<T> {
  /**
   * Internal Invariants:
   * - All elements are unique.
   * - All elements can be in at most one set.
   * - If an element has no children, its entry in the children map is undefined.
   * - If an element has children, its children are the contents of the set stored in it's entry in the children map.
   * - If an element is a child, its parent will have it in it's children set.
   * - If an element is a root, its parent is itself.
   * - If an element has no rank, its entry in the rank map is 0.
   */

  // element -> parent
  private parent: Map<T, T> = new Map()
  // element -> children Set
  private children: Map<T, Set<T> | undefined> = new Map()
  // element -> rank
  private rank: Map<T, number> = new Map()

  /**
   * Creates a new DisjointSets instance with each element in its own singleton set.
   *
   * Time complexity: O(n), where n is the number of elements in the initial set.
   *
   * @param elements - Initial elements to add to the data structure.
   */
  constructor(elements: T[]) {
    for (const element of elements) {
      this.parent.set(element, element)
      this.children.set(element, undefined)
      this.rank.set(element, 0)
    }
  }

  /**
   * Finds the root of the set containing the given element, applying path compression.
   *
   * Time complexity: O(α(n)), where α(n) is the inverse Ackermann function and is effectively constant.
   *
   * @param element - The element for which to find the set root.
   * @returns The root of the set, or undefined if the element is not in any set.
   */
  find(element: T): T | undefined {
    let parent = this.parent.get(element)

    // undefined if the element is not in any sets
    if (parent === undefined) {
      return undefined
    }
    // if the element is a root, return it
    if (parent === element) {
      return element
    }

    // track path for compression and mutate children sets on the way up
    const path: T[] = []
    let current = element

    while (parent !== current) {
      path.push(current)

      // remove the previous node from its old parent's children set
      if (this.children.get(parent) !== undefined) {
        this.children.get(parent)?.delete(current)
      }

      current = parent
      parent = this.parent.get(current)! // safety: data structure invariant
    }

    const root = current

    // compress the path and reattach nodes directly to the root
    for (const node of path) {
      this.parent.set(node, root)
      let rootChildren = this.children.get(root)
      if (rootChildren === undefined) {
        rootChildren = new Set()
        this.children.set(root, rootChildren)
      }
      rootChildren.add(node)
    }

    return root
  }

  /**
   * Merges the sets containing the two given elements using union by rank.
   *
   * Time complexity: O(1) amortized (due to potential child array resizing)
   *
   * @param element1 - An element from the first set.
   * @param element2 - An element from the second set.
   * @returns The root of the merged set, or undefined if either element is not in any set.
   */
  union(element1: T, element2: T): T | undefined {
    const root1 = this.find(element1)
    const root2 = this.find(element2)
    if (root1 === undefined || root2 === undefined) {
      return undefined
    }

    // if the elements are already in the same set, return the root
    if (root1 === root2) {
      return root1
    }

    const rank1 = this.rank.get(root1)! // safety: should never be undefined
    const rank2 = this.rank.get(root2)! // ^

    const attach = (childRoot: T, parentRoot: T) => {
      this.parent.set(childRoot, parentRoot)

      let parentChildren = this.children.get(parentRoot)
      if (parentChildren === undefined) {
        parentChildren = new Set()
        this.children.set(parentRoot, parentChildren)
      }
      parentChildren.add(childRoot)
    }

    if (rank1 < rank2) {
      attach(root1, root2)
      return root2
    }
    if (rank1 > rank2) {
      attach(root2, root1)
      return root1
    }
    attach(root2, root1)
    this.rank.set(root1, rank1 + 1)
    return root1
  }

  /**
   * Finds all elements in the same set as the given element. Elements are not returned in
   * any guaranteed order, and subsequent calls to findAllMembers may return different orders
   * for the same elements.
   *
   * Time complexity: O(n), where n is the number of elements in the Disjoint Sets.
   * Worst-case n is all elements in the Disjoint Sets, average-case n is the average size of the constituent sets.
   *
   * @param element - The element for which to find the set members.
   * @returns An array of all elements in the set, or undefined if element is not in any set.
   */
  findAllMembers(element: T): T[] | undefined {
    const root = this.find(element)! // safety: data structure invariant

    const result: T[] = []
    const stack: T[] = [root]

    while (stack.length > 0) {
      const current = stack.pop()! // safety: stack length > 0 guaranteed by loop condition
      result.push(current)

      const children = this.children.get(current)
      if (children !== undefined) {
        for (const child of children) {
          stack.push(child)
        }
      }
    }

    return result
  }

  /**
   * Returns all sets in the data structure by finding all roots and traversing their trees.
   *
   * Time complexity: O(n), where n is the number of elements in the data structure.
   *
   * @returns An array of arrays, where each inner array contains all members of a set.
   */
  findAllSets(): T[][] {
    const sets: T[][] = []
    for (const [element, parent] of this.parent) {
      if (element === parent) {
        const members = this.findAllMembers(element)
        if (members !== undefined) {
          sets.push(members)
        }
      }
    }
    return sets
  }

  /**
   * Inserts a new element into the disjoint sets if it has not already been inserted.
   *
   * Time complexity: O(1)
   *
   * @param element - The element to insert into the disjoint sets.
   * @returns The element if it was inserted, undefined if it already existed.
   */
  insert(element: T): T | undefined {
    if (this.parent.has(element)) {
      return undefined
    }
    this.parent.set(element, element)
    this.children.set(element, undefined)
    this.rank.set(element, 0)
    return element
  }

  /**
   * Removes an element from the data structure.
   * If the element is a set root with children, one child is promoted to be the new root.
   *
   * Time complexity: O(1)
   *
   * @param element - The element to remove.
   * @returns The removed element, or undefined if the element was not in any set.
   */
  remove(element: T): T | undefined {
    const parent = this.parent.get(element)
    if (parent === undefined) {
      return undefined
    }

    const elementChildren = this.children.get(element)
    const isRoot = parent === element

    // determine the new parent for element's children
    let newParent: T | undefined
    if (!isRoot) {
      newParent = parent
      this.children.get(parent)?.delete(element)
    }
    else if (elementChildren !== undefined && elementChildren.size > 0) {
      const first = elementChildren.values().next()
      if (!first.done) {
        newParent = first.value
        this.parent.set(newParent, newParent)
        this.rank.set(newParent, this.rank.get(element) ?? 0)
      }
    }

    // reattach children to the new parent
    if (newParent !== undefined && elementChildren !== undefined) {
      let newParentChildren = this.children.get(newParent)
      if (newParentChildren === undefined) {
        newParentChildren = new Set()
        this.children.set(newParent, newParentChildren)
      }
      for (const child of elementChildren) {
        if (child !== newParent) {
          this.parent.set(child, newParent)
          newParentChildren.add(child)
        }
      }
    }

    this.parent.delete(element)
    this.children.delete(element)
    this.rank.delete(element)
    return element
  }
}
