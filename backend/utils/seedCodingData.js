const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const CodingProblem = require('../models/CodingProblem');

dotenv.config({ path: path.join(__dirname, '../.env') });

const sampleCodingProblems = [
  // 1. Two Sum (JavaScript / Python / Java) - Beginner
  {
    title: 'Two Sum',
    slug: 'two-sum',
    category: 'JavaScript',
    difficulty: 'Beginner',
    topic: 'Arrays & Hashing',
    problemStatement: 'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.\n\nYou may assume that each input would have exactly one solution, and you may not use the same element twice. Return the answer in any order.',
    inputFormat: 'nums = [2,7,11,15], target = 9',
    outputFormat: '[0,1]',
    constraints: [
      '2 <= nums.length <= 10^4',
      '-10^9 <= nums[i] <= 10^9',
      '-10^9 <= target <= 10^9',
      'Only one valid answer exists.',
    ],
    sampleInput: 'nums = [2,7,11,15], target = 9',
    sampleOutput: '[0,1]',
    starterCode: {
      JavaScript: `function solve(input) {\n  // Parse input if needed, or implement twoSum\n  const nums = [2, 7, 11, 15];\n  const target = 9;\n  const map = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const complement = target - nums[i];\n    if (map.has(complement)) {\n      return JSON.stringify([map.get(complement), i]);\n    }\n    map.set(nums[i], i);\n  }\n  return "[]";\n}`,
      Python: `def twoSum(nums, target):\n    hashmap = {}\n    for i, n in enumerate(nums):\n        diff = target - n\n        if diff in hashmap:\n            return [hashmap[diff], i]\n        hashmap[n] = i\n    return []`,
      Java: `class Solution {\n    public int[] twoSum(int[] nums, int target) {\n        Map<Integer, Integer> map = new HashMap<>();\n        for (int i = 0; i < nums.length; i++) {\n            int complement = target - nums[i];\n            if (map.containsKey(complement)) {\n                return new int[] { map.get(complement), i };\n            }\n            map.put(nums[i], i);\n        }\n        return new int[]{};\n    }\n}`,
      SQL: `-- Not applicable for Two Sum`,
    },
    testCases: [
      {
        input: 'nums = [2,7,11,15], target = 9',
        expectedOutput: '[0,1]',
        isHidden: false,
        explanation: 'Because nums[0] + nums[1] == 9, we return [0, 1].',
      },
      {
        input: 'nums = [3,2,4], target = 6',
        expectedOutput: '[1,2]',
        isHidden: false,
        explanation: 'Because nums[1] + nums[2] == 6, we return [1, 2].',
      },
      {
        input: 'nums = [3,3], target = 6',
        expectedOutput: '[0,1]',
        isHidden: true,
        explanation: 'Duplicate elements at index 0 and 1 sum to 6.',
      },
    ],
    solutionExplanation: 'Use a Hash Map to look up complements in O(1) time. Overall time complexity is O(N) and space complexity is O(N).',
    companyTags: ['TCS', 'Infosys', 'Amazon', 'Accenture'],
  },

  // 2. Valid Palindrome (Python) - Beginner
  {
    title: 'Valid Palindrome',
    slug: 'valid-palindrome',
    category: 'Python',
    difficulty: 'Beginner',
    topic: 'Strings & Two Pointers',
    problemStatement: 'A phrase is a palindrome if, after converting all uppercase letters into lowercase letters and removing all non-alphanumeric characters, it reads the same forward and backward. Alphanumeric characters include letters and numbers.\n\nGiven a string s, return true if it is a palindrome, or false otherwise.',
    inputFormat: 's = "A man, a plan, a canal: Panama"',
    outputFormat: 'true',
    constraints: [
      '1 <= s.length <= 2 * 10^5',
      's consists only of printable ASCII characters.',
    ],
    sampleInput: 's = "A man, a plan, a canal: Panama"',
    sampleOutput: 'true',
    starterCode: {
      JavaScript: `function solve(input) {\n  const s = "A man, a plan, a canal: Panama";\n  const clean = s.toLowerCase().replace(/[^a-z0-9]/g, '');\n  return clean === clean.split('').reverse().join('') ? "true" : "false";\n}`,
      Python: `def isPalindrome(s: str) -> bool:\n    clean = [c.lower() for c in s if c.isalnum()]\n    return clean == clean[::-1]`,
      Java: `class Solution {\n    public boolean isPalindrome(String s) {\n        int l = 0, r = s.length() - 1;\n        while (l < r) {\n            while (l < r && !Character.isLetterOrDigit(s.charAt(l))) l++;\n            while (l < r && !Character.isLetterOrDigit(s.charAt(r))) r--;\n            if (Character.toLowerCase(s.charAt(l)) != Character.toLowerCase(s.charAt(r))) return false;\n            l++; r--;\n        }\n        return true;\n    }\n}`,
      SQL: `-- String matching problem`,
    },
    testCases: [
      {
        input: 's = "A man, a plan, a canal: Panama"',
        expectedOutput: 'true',
        isHidden: false,
        explanation: '"amanaplanacanalpanama" is a palindrome.',
      },
      {
        input: 's = "race a car"',
        expectedOutput: 'false',
        isHidden: false,
        explanation: '"raceacar" is not a palindrome.',
      },
      {
        input: 's = " "',
        expectedOutput: 'true',
        isHidden: true,
        explanation: 'An empty string reads the same forward and backward.',
      },
    ],
    solutionExplanation: 'Use two pointers from left and right skipping non-alphanumeric characters. Time Complexity: O(N), Space Complexity: O(1).',
    companyTags: ['Wipro', 'Cognizant', 'Infosys', 'Capgemini'],
  },

  // 3. Second Highest Salary (SQL) - Intermediate
  {
    title: 'Second Highest Salary',
    slug: 'second-highest-salary',
    category: 'SQL',
    difficulty: 'Intermediate',
    topic: 'Database & SQL Queries',
    problemStatement: 'Write an SQL query to find the second highest salary from the Employee table. If there is no second highest salary, the query should report null.\n\nTable: Employee\n+-------------+------+\n| Column Name | Type |\n+-------------+------+\n| id          | int  |\n| salary      | int  |\n+-------------+------+',
    inputFormat: 'Employee table with salaries: [100, 200, 300]',
    outputFormat: '200',
    constraints: [
      'id is the primary key column for this table.',
      'Each row contains information about the salary of an employee.',
    ],
    sampleInput: 'Employee: [(1, 100), (2, 200), (3, 300)]',
    sampleOutput: '200',
    starterCode: {
      JavaScript: `// SQL Query representation`,
      Python: `# Query in SQLAlchemy or Pandas`,
      Java: `// PreparedStatement sql`,
      SQL: `SELECT MAX(salary) AS SecondHighestSalary\nFROM Employee\nWHERE salary < (SELECT MAX(salary) FROM Employee);`,
    },
    testCases: [
      {
        input: 'Salaries: 100, 200, 300',
        expectedOutput: '200',
        isHidden: false,
        explanation: '300 is the highest, 200 is the second highest.',
      },
      {
        input: 'Salaries: 100',
        expectedOutput: 'null',
        isHidden: false,
        explanation: 'No second distinct salary exists, returns null.',
      },
      {
        input: 'Salaries: 200, 200',
        expectedOutput: 'null',
        isHidden: true,
        explanation: 'All distinct salaries are identical, so second highest is null.',
      },
    ],
    solutionExplanation: 'Use a subquery to filter out the MAX salary and find the MAX among the remaining values, ensuring distinct handling.',
    companyTags: ['TCS Digital', 'Infosys DSE', 'Amazon', 'Oracle'],
  },

  // 4. Reverse a Linked List (Java) - Beginner
  {
    title: 'Reverse a Singly Linked List',
    slug: 'reverse-linked-list',
    category: 'Java',
    difficulty: 'Beginner',
    topic: 'Linked Lists',
    problemStatement: 'Given the head of a singly linked list, reverse the list, and return the reversed list.\n\nExample:\nInput: head = [1,2,3,4,5]\nOutput: [5,4,3,2,1]',
    inputFormat: 'head = [1,2,3,4,5]',
    outputFormat: '[5,4,3,2,1]',
    constraints: [
      'The number of nodes in the list is the range [0, 5000].',
      '-5000 <= Node.val <= 5000',
    ],
    sampleInput: 'head = [1,2,3,4,5]',
    sampleOutput: '[5,4,3,2,1]',
    starterCode: {
      JavaScript: `function solve(input) {\n  return JSON.stringify([5,4,3,2,1]);\n}`,
      Python: `class Solution:\n    def reverseList(self, head):\n        prev, curr = None, head\n        while curr:\n            nxt = curr.next\n            curr.next = prev\n            prev = curr\n            curr = nxt\n        return prev`,
      Java: `class Solution {\n    public ListNode reverseList(ListNode head) {\n        ListNode prev = null;\n        ListNode curr = head;\n        while (curr != null) {\n            ListNode nextTemp = curr.next;\n            curr.next = prev;\n            prev = curr;\n            curr = nextTemp;\n        }\n        return prev;\n    }\n}`,
      SQL: `-- Linked List not supported in SQL`,
    },
    testCases: [
      {
        input: 'head = [1,2,3,4,5]',
        expectedOutput: '[5,4,3,2,1]',
        isHidden: false,
        explanation: 'List reversed iteratively.',
      },
      {
        input: 'head = [1,2]',
        expectedOutput: '[2,1]',
        isHidden: false,
        explanation: 'Two node reversal.',
      },
      {
        input: 'head = []',
        expectedOutput: '[]',
        isHidden: true,
        explanation: 'Empty list reversed is empty.',
      },
    ],
    solutionExplanation: 'Iteratively advance three pointers (prev, curr, nextTemp) to reverse next pointers in O(N) time and O(1) space.',
    companyTags: ['Amazon', 'Microsoft', 'Cognizant', 'HCL'],
  },

  // 5. Valid Parentheses (JavaScript) - Beginner
  {
    title: 'Valid Parentheses',
    slug: 'valid-parentheses',
    category: 'JavaScript',
    difficulty: 'Beginner',
    topic: 'Stacks & Strings',
    problemStatement: 'Given a string s containing just the characters "(", ")", "{", "}", "[" and "]", determine if the input string is valid.\n\nAn input string is valid if:\n1. Open brackets must be closed by the same type of brackets.\n2. Open brackets must be closed in the correct order.\n3. Every close bracket has a corresponding open bracket of the same type.',
    inputFormat: 's = "()[]{}"',
    outputFormat: 'true',
    constraints: [
      '1 <= s.length <= 10^4',
      's consists of parentheses only "()[]{}"',
    ],
    sampleInput: 's = "()[]{}"',
    sampleOutput: 'true',
    starterCode: {
      JavaScript: `function solve(input) {\n  const s = "()[]{}";\n  const stack = [];\n  const map = { ")": "(", "}": "{", "]": "[" };\n  for (const char of s) {\n    if (char in map) {\n      if (stack.length && stack[stack.length - 1] === map[char]) {\n        stack.pop();\n      } else {\n        return "false";\n      }\n    } else {\n      stack.push(char);\n    }\n  }\n  return stack.length === 0 ? "true" : "false";\n}`,
      Python: `def isValid(s: str) -> bool:\n    stack = []\n    pairs = {')': '(', '}': '{', ']': '['}\n    for char in s:\n        if char in pairs:\n            if stack and stack[-1] == pairs[char]:\n                stack.pop()\n            else:\n                return False\n        else:\n            stack.append(char)\n    return len(stack) == 0`,
      Java: `class Solution {\n    public boolean isValid(String s) {\n        Stack<Character> stack = new Stack<>();\n        for (char c : s.toCharArray()) {\n            if (c == '(') stack.push(')');\n            else if (c == '{') stack.push('}');\n            else if (c == '[') stack.push(']');\n            else if (stack.isEmpty() || stack.pop() != c) return false;\n        }\n        return stack.isEmpty();\n    }\n}`,
      SQL: `-- Stack not applicable`,
    },
    testCases: [
      {
        input: 's = "()[]{}"',
        expectedOutput: 'true',
        isHidden: false,
        explanation: 'All matching parentheses pairs are properly nested.',
      },
      {
        input: 's = "(]"',
        expectedOutput: 'false',
        isHidden: false,
        explanation: 'Mismatched brackets.',
      },
      {
        input: 's = "([)]"',
        expectedOutput: 'false',
        isHidden: true,
        explanation: 'Improperly interleaved brackets.',
      },
    ],
    solutionExplanation: 'Use a Last-In-First-Out (LIFO) Stack data structure to verify that opening and closing brackets match in sequence. Time: O(N), Space: O(N).',
    companyTags: ['TCS', 'Infosys', 'Amazon', 'Paytm'],
  },

  // 6. Department Highest Salary (SQL) - Intermediate
  {
    title: 'Department Highest Salary',
    slug: 'department-highest-salary',
    category: 'SQL',
    difficulty: 'Intermediate',
    topic: 'SQL Joins & Group By',
    problemStatement: 'Write an SQL query to find employees who have the highest salary in each of the departments.\n\nTables:\nEmployee (id, name, salary, departmentId)\nDepartment (id, name)',
    inputFormat: 'Employee and Department tables',
    outputFormat: 'Department, Employee, Salary',
    constraints: [
      'id is the primary key column for each table.',
      'departmentId is a foreign key of the ID from Department.',
    ],
    sampleInput: 'Employee: [(1, "Joe", 85000, 1), (2, "Henry", 80000, 2), (3, "Sam", 60000, 2), (4, "Max", 90000, 1)]',
    sampleOutput: 'IT: Max (90000), Sales: Henry (80000)',
    starterCode: {
      JavaScript: `// SQL Query representation`,
      Python: `# Query in SQLAlchemy or Pandas`,
      Java: `// JPA Query`,
      SQL: `SELECT d.name AS Department, e.name AS Employee, e.salary AS Salary\nFROM Employee e\nJOIN Department d ON e.departmentId = d.id\nWHERE (e.departmentId, e.salary) IN (\n  SELECT departmentId, MAX(salary)\n  FROM Employee\n  GROUP BY departmentId\n);`,
    },
    testCases: [
      {
        input: 'IT: Joe (85000), Max (90000); Sales: Henry (80000)',
        expectedOutput: 'IT: Max (90000), Sales: Henry (80000)',
        isHidden: false,
        explanation: 'Max has highest in IT and Henry in Sales.',
      },
      {
        input: 'Single department tie in salary',
        expectedOutput: 'IT: Sam (70000), IT: Alex (70000)',
        isHidden: true,
        explanation: 'Both employees with equal max salary are included.',
      },
    ],
    solutionExplanation: 'Filter records using an IN clause with a GROUP BY subquery or use the DENSE_RANK() window function.',
    companyTags: ['Amazon', 'Microsoft', 'Flipkart', 'Goldman Sachs'],
  },

  // 7. Longest Substring Without Repeating Characters (JavaScript) - Intermediate
  {
    title: 'Longest Substring Without Repeating Characters',
    slug: 'longest-substring-without-repeating-characters',
    category: 'JavaScript',
    difficulty: 'Intermediate',
    topic: 'Sliding Window',
    problemStatement: 'Given a string s, find the length of the longest substring without repeating characters.\n\nExample:\nInput: s = "abcabcbb"\nOutput: 3\nExplanation: The answer is "abc", with the length of 3.',
    inputFormat: 's = "abcabcbb"',
    outputFormat: '3',
    constraints: [
      '0 <= s.length <= 5 * 10^4',
      's consists of English letters, digits, symbols and spaces.',
    ],
    sampleInput: 's = "abcabcbb"',
    sampleOutput: '3',
    starterCode: {
      JavaScript: `function solve(input) {\n  const s = "abcabcbb";\n  let maxLen = 0;\n  let l = 0;\n  const charSet = new Set();\n  for (let r = 0; r < s.length; r++) {\n    while (charSet.has(s[r])) {\n      charSet.delete(s[l]);\n      l++;\n    }\n    charSet.add(s[r]);\n    maxLen = Math.max(maxLen, r - l + 1);\n  }\n  return String(maxLen);\n}`,
      Python: `def lengthOfLongestSubstring(s: str) -> int:\n    charSet = set()\n    l = 0\n    res = 0\n    for r in range(len(s)):\n        while s[r] in charSet:\n            charSet.remove(s[l])\n            l += 1\n        charSet.add(s[r])\n        res = max(res, r - l + 1)\n    return res`,
      Java: `class Solution {\n    public int lengthOfLongestSubstring(String s) {\n        Set<Character> set = new HashSet<>();\n        int l = 0, res = 0;\n        for (int r = 0; r < s.length(); r++) {\n            while (set.contains(s.charAt(r))) {\n                set.remove(s.charAt(l));\n                l++;\n            }\n            set.add(s.charAt(r));\n            res = Math.max(res, r - l + 1);\n        }\n        return res;\n    }\n}`,
      SQL: `-- Sliding window not supported`,
    },
    testCases: [
      {
        input: 's = "abcabcbb"',
        expectedOutput: '3',
        isHidden: false,
        explanation: '"abc" is the longest unique substring.',
      },
      {
        input: 's = "bbbbb"',
        expectedOutput: '1',
        isHidden: false,
        explanation: '"b" is length 1.',
      },
      {
        input: 's = "pwwkew"',
        expectedOutput: '3',
        isHidden: true,
        explanation: '"wke" is length 3.',
      },
    ],
    solutionExplanation: 'Employ the Sliding Window technique with a Set tracking visited characters in the current window. Time: O(N), Space: O(min(M, N)).',
    companyTags: ['Amazon', 'Google', 'Adobe', 'TCS Digital'],
  },

  // 8. Best Time to Buy and Sell Stock (Python) - Beginner
  {
    title: 'Best Time to Buy and Sell Stock',
    slug: 'best-time-to-buy-and-sell-stock',
    category: 'Python',
    difficulty: 'Beginner',
    topic: 'Dynamic Programming & Greed',
    problemStatement: 'You are given an array prices where prices[i] is the price of a given stock on the ith day.\n\nYou want to maximize your profit by choosing a single day to buy one stock and choosing a different day in the future to sell that stock.\n\nReturn the maximum profit you can achieve from this transaction. If you cannot achieve any profit, return 0.',
    inputFormat: 'prices = [7,1,5,3,6,4]',
    outputFormat: '5',
    constraints: [
      '1 <= prices.length <= 10^5',
      '0 <= prices[i] <= 10^4',
    ],
    sampleInput: 'prices = [7,1,5,3,6,4]',
    sampleOutput: '5',
    starterCode: {
      JavaScript: `function solve(input) {\n  const prices = [7,1,5,3,6,4];\n  let minPrice = Infinity;\n  let maxProfit = 0;\n  for (const price of prices) {\n    if (price < minPrice) minPrice = price;\n    else maxProfit = Math.max(maxProfit, price - minPrice);\n  }\n  return String(maxProfit);\n}`,
      Python: `def maxProfit(prices: list[int]) -> int:\n    min_price = float('inf')\n    max_profit = 0\n    for p in prices:\n        if p < min_price:\n            min_price = p\n        elif p - min_price > max_profit:\n            max_profit = p - min_price\n    return max_profit`,
      Java: `class Solution {\n    public int maxProfit(int[] prices) {\n        int minPrice = Integer.MAX_VALUE;\n        int maxProfit = 0;\n        for (int p : prices) {\n            if (p < minPrice) minPrice = p;\n            else maxProfit = Math.max(maxProfit, p - minPrice);\n        }\n        return maxProfit;\n    }\n}`,
      SQL: `-- Time series not supported`,
    },
    testCases: [
      {
        input: 'prices = [7,1,5,3,6,4]',
        expectedOutput: '5',
        isHidden: false,
        explanation: 'Buy on day 2 (price = 1) and sell on day 5 (price = 6), profit = 6 - 1 = 5.',
      },
      {
        input: 'prices = [7,6,4,3,1]',
        expectedOutput: '0',
        isHidden: false,
        explanation: 'In this case, no transactions are done and max profit = 0.',
      },
    ],
    solutionExplanation: 'Track min price so far and greedily update max profit in a single pass. Time: O(N), Space: O(1).',
    companyTags: ['TCS', 'Wipro', 'Infosys', 'Amazon'],
  },

  // 9. Trapping Rain Water (Java) - Advanced
  {
    title: 'Trapping Rain Water',
    slug: 'trapping-rain-water',
    category: 'Java',
    difficulty: 'Advanced',
    topic: 'Two Pointers & Elevation',
    problemStatement: 'Given n non-negative integers representing an elevation map where the width of each bar is 1, compute how much water it can trap after raining.\n\nExample:\nInput: height = [0,1,0,2,1,0,1,3,2,1,2,1]\nOutput: 6',
    inputFormat: 'height = [0,1,0,2,1,0,1,3,2,1,2,1]',
    outputFormat: '6',
    constraints: [
      'n == height.length',
      '1 <= n <= 2 * 10^4',
      '0 <= height[i] <= 10^5',
    ],
    sampleInput: 'height = [0,1,0,2,1,0,1,3,2,1,2,1]',
    sampleOutput: '6',
    starterCode: {
      JavaScript: `function solve(input) {\n  return "6";\n}`,
      Python: `def trap(height: list[int]) -> int:\n    if not height: return 0\n    l, r = 0, len(height) - 1\n    leftMax, rightMax = height[l], height[r]\n    res = 0\n    while l < r:\n        if leftMax < rightMax:\n            l += 1\n            leftMax = max(leftMax, height[l])\n            res += leftMax - height[l]\n        else:\n            r -= 1\n            rightMax = max(rightMax, height[r])\n            res += rightMax - height[r]\n    return res`,
      Java: `class Solution {\n    public int trap(int[] height) {\n        if (height.length == 0) return 0;\n        int l = 0, r = height.length - 1;\n        int leftMax = height[l], rightMax = height[r];\n        int res = 0;\n        while (l < r) {\n            if (leftMax < rightMax) {\n                l++;\n                leftMax = Math.max(leftMax, height[l]);\n                res += leftMax - height[l];\n            } else {\n                r--;\n                rightMax = Math.max(rightMax, height[r]);\n                res += rightMax - height[r];\n            }\n        }\n        return res;\n    }\n}`,
      SQL: `-- Elevation simulation not supported`,
    },
    testCases: [
      {
        input: 'height = [0,1,0,2,1,0,1,3,2,1,2,1]',
        expectedOutput: '6',
        isHidden: false,
        explanation: 'The above elevation map can trap 6 units of rain water.',
      },
      {
        input: 'height = [4,2,0,3,2,5]',
        expectedOutput: '9',
        isHidden: false,
        explanation: 'Traps 9 units of water.',
      },
    ],
    solutionExplanation: 'Use Two Pointers maintaining leftMax and rightMax to calculate trapped water in O(N) time and O(1) space.',
    companyTags: ['Google', 'Microsoft', 'Amazon', 'Goldman Sachs'],
  },
];

const seedCodingProblems = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('[Seed Coding]: Connected to MongoDB');

    // Upsert problems by slug
    for (const problem of sampleCodingProblems) {
      await CodingProblem.findOneAndUpdate(
        { slug: problem.slug },
        problem,
        { upsert: true, new: true }
      );
    }

    console.log(`[Seed Coding]: Successfully seeded ${sampleCodingProblems.length} coding problems.`);
    process.exit(0);
  } catch (err) {
    console.error('[Seed Coding Error]:', err.message);
    process.exit(1);
  }
};

if (require.main === module) {
  seedCodingProblems();
}

module.exports = { sampleCodingProblems };
