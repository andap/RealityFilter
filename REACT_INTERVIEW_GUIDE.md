# Engineer Interview Guide – Technology Level: ReactJS

This section assesses proficiency in React fundamentals, component design, state management, hooks, performance optimization, testing, and best practices for building scalable frontend applications.

---

## 1. Core Concepts

### a. How does the virtual DOM work, and what are its real performance implications?

**What to look for:**
- Explains reconciliation and diffing logic.
- Understands when VDOM adds or removes cost.
- Connects to React Fiber's scheduling.

---

### b. Re-renders and Control

**Code Challenge:**

```jsx
import React, { useState, memo } from 'react';

const ExpensiveChild = memo(({ data, onClick }) => {
  console.log('ExpensiveChild rendered');
  return (
    <div>
      <p>Count: {data.count}</p>
      <button onClick={onClick}>Click me</button>
    </div>
  );
});

function Parent() {
  const [count, setCount] = useState(0);
  const [text, setText] = useState('');

  const data = { count };

  const handleClick = () => {
    setCount(c => c + 1);
  };

  return (
    <div>
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Type something"
      />
      <ExpensiveChild data={data} onClick={handleClick} />
    </div>
  );
}
```

**Questions:**
1. How many times will "ExpensiveChild rendered" log when you type in the input?
2. How many times when you click the button?
3. What are the problems with this code and how would you fix them?

**What to look for:**
- Identifies that memo doesn't prevent re-renders due to new object/function references
- Understands that `data` object is recreated on every render
- Suggests useMemo for `data` and useCallback for `handleClick`
- Discusses referential equality and shallow comparison
- May mention React.memo's second argument for custom comparison

---

### c. How do you structure React components for readability and reusability at scale?

**What to look for:**
- Mentions single-responsibility, composability, and naming.
- Discusses trade-offs between DRYness and clarity.
- Connects to long-term maintainability.

---

## 2. Hooks

### a. useEffect Dependencies

Reference: [You Might Not Need an Effect](https://react.dev/learn/you-might-not-need-an-effect)

**Code Challenge:**

```jsx
function UserProfile({ userId }) {
  const [user, setUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setIsLoading(true);
    fetchUser(userId).then(userData => {
      setUser(userData);
      fetchUserPosts(userData.id).then(postsData => {
        setPosts(postsData);
        setIsLoading(false);
      });
    });
  }, [userId]);

  const filteredPosts = posts.filter(post => post.likes > 10);

  return isLoading ? (
    <div>Loading...</div>
  ) : (
    <div>
      <h1>{user?.name}</h1>
      <PostList posts={filteredPosts} />
    </div>
  );
}

function PostList({ posts }) {
  const [sortOrder, setSortOrder] = useState('desc');

  useEffect(() => {
    console.log('Posts changed, sorting...');
    const sorted = [...posts].sort((a, b) =>
      sortOrder === 'desc' ? b.date - a.date : a.date - b.date
    );
    // Do something with sorted...
  }, [posts]);

  return (
    <div>
      <button onClick={() => setSortOrder(s => s === 'desc' ? 'asc' : 'desc')}>
        Toggle Sort
      </button>
      {posts.map(post => <div key={post.id}>{post.title}</div>)}
    </div>
  );
}
```

**Questions:**
1. What happens if `userId` changes while the first fetch is still pending?
2. What issues exist in the `PostList` useEffect, and what would you do instead?
3. Is `filteredPosts` calculated optimally? What happens on re-renders?
4. How would you refactor this code?

**What to look for:**
- Identifies race condition in UserProfile (no cleanup, no abort controller)
- Recognizes that PostList's useEffect should likely be useMemo for derived state
- Understands that filteredPosts is recalculated on every render
- Mentions the need for cleanup functions
- Discusses when NOT to use useEffect (derived state, event handlers)
- Suggests better patterns: React Query, SWR, or proper async state management
- Identifies missing `sortOrder` dependency in useEffect

---

### b. useMemo / useCallback

**Code Challenge:**

```jsx
function DataDashboard({ data }) {
  const [filter, setFilter] = useState('');
  const [threshold, setThreshold] = useState(50);

  // Memoization attempt #1
  const processedData = useMemo(() => {
    console.log('Processing data...');
    return data
      .filter(item => item.name.toLowerCase().includes(filter.toLowerCase()))
      .map(item => ({
        ...item,
        score: calculateComplexScore(item),
        isHighlight: item.value > threshold
      }));
  }, [data, filter, threshold]);

  // Memoization attempt #2
  const handleItemClick = useCallback((item) => {
    console.log('Clicked:', item);
    sendAnalytics({
      type: 'click',
      item: item,
      threshold: threshold,
      timestamp: Date.now()
    });
  }, [item, threshold]);

  // Memoization attempt #3
  const expensiveConfig = useMemo(() => {
    return {
      theme: 'dark',
      onItemClick: (item) => handleItemClick(item)
    };
  }, [handleItemClick]);

  return (
    <div>
      <input value={filter} onChange={e => setFilter(e.target.value)} />
      <input
        type="number"
        value={threshold}
        onChange={e => setThreshold(Number(e.target.value))}
      />
      <VirtualizedList
        items={processedData}
        config={expensiveConfig}
      />
    </div>
  );
}

const VirtualizedList = memo(({ items, config }) => {
  console.log('VirtualizedList rendered');
  return (
    <div>
      {items.map(item => (
        <div
          key={item.id}
          onClick={() => config.onItemClick(item)}
        >
          {item.name}: {item.score}
        </div>
      ))}
    </div>
  );
});
```

**Questions:**
1. What's wrong with `handleItemClick`'s dependencies?
2. Why doesn't `expensiveConfig` prevent re-renders of `VirtualizedList`?
3. Is the `useMemo` for `processedData` actually helpful or could it hurt performance?
4. How would you fix these issues?

**What to look for:**
- Identifies that `item` in handleItemClick dependencies is undefined/wrong
- Understands that useMemo/useCallback create new functions on every render until deps stabilize
- Recognizes that `expensiveConfig` creates a new object every time despite memoization
- Discusses when memoization overhead exceeds benefits
- Suggests proper dependency management
- Mentions profiling before optimizing
- May suggest useEvent (experimental) or different patterns for event handlers

---

### c. When does it make sense to extract shared logic into a custom hook?

**What to look for:**
- Identifies repetitive side-effect or state logic.
- Avoids over-abstraction and premature generalization.
- Mentions encapsulation and testability gains.

---

## 3. State Management

### a. How do you differentiate between UI state, derived state, and server state in React?

**What to look for:**
- Defines each clearly with examples.
- Discusses data freshness and ownership.
- Connects to libraries (React Query, Zustand) for complex cases.

---

### b. When does Context API start to become inefficient or overused?

**What to look for:**
- Explains re-render propagation and performance cost.
- Mentions selective context or slicing strategies.
- Suggests alternatives (event buses, external stores).

---

### c. What's your approach to managing complex, interdependent state transitions?

**What to look for:**
- Discusses reducer patterns or finite state machines.
- Emphasizes predictability and traceability.
- Connects to user-facing reliability and testability.

---

## 4. Performance Optimization

### a. How do you approach diagnosing and prioritizing React performance issues?

**What to look for:**
- Mentions React Profiler, flame charts, and metrics.
- Focuses on measuring before optimizing.
- Balances perceived vs actual gains.

---

### b. How do you optimize perceived performance in React applications?

**What to look for:**
- Mentions Suspense, skeleton loaders, and async UX.
- Connects optimization to user experience metrics.
- Balances responsiveness and maintainability.

---

## 5. Architecture, Patterns & UI Systems

### a. How do you decide whether to lift state or introduce a shared context?

**What to look for:**
- Mentions ownership, scope, and re-render implications.
- Avoids premature global state.
- Balances clarity and performance.

---

### b. How do you handle error boundaries and failure scenarios in React?

**What to look for:**
- Mentions user feedback, retry logic, and fallback UIs.
- Differentiates between recoverable and fatal errors.
- Connects to observability and postmortems.

---

### c. How do you ensure your React architecture scales across multiple teams or brands?

**What to look for:**
- Mentions modular design, shared components, and governance.
- Discusses documentation and version control.
- Connects to CI/CD and dependency management.

---

### d. How do you approach building or extending a UI component library (e.g., MUI, ShadCN) to match brand or accessibility requirements?

**What to look for:**
- Understands design tokens, theming systems, and accessibility (ARIA roles, focus states).
- Mentions balancing customization vs maintainability.
- Discusses abstraction layers, API consistency, and DX (developer experience).
- Connects component library evolution to scalability and cross-team governance.

---

### e. How do you decide between using a library (Formik, React Hook Form) and implementing custom form logic?

**What to look for:**
- Mentions trade-offs: performance, flexibility, complexity, and validation requirements.
- Understands controlled vs uncontrolled approaches.
- Discusses long-term maintainability, bundle size, and team familiarity.
- Highlights integration with UI components and async validation workflows.

---

## 6. Rendering & Delivery

### a. How do you decide between SSR, SSG, and CSR when building a React application?

**What to look for:**
- Understands trade-offs among server-side rendering, static generation, and client rendering.
- Mentions performance, caching, SEO, personalization, and infrastructure constraints.
- Connects framework capabilities (Next.js ISR, Remix loaders) to business needs.

---

## 7. Advanced Topics (Optional Deep Dive)

### a. React 18+ Features

**Discussion Points:**
- Concurrent rendering and its implications
- useTransition vs useDeferredValue
- Suspense for data fetching patterns
- Automatic batching of state updates

---

### b. React Server Components (RSC)

**Discussion Points:**
- Server vs Client component boundaries
- Data fetching in Server Components
- Streaming and progressive hydration
- When to use "use client" directive

**What to look for:**
- Understands zero-bundle-size components
- Discusses implications for data fetching patterns
- Mentions framework support (Next.js App Router)

---

### c. Testing Strategies

**Discussion Points:**
- Testing Library principles (user-centric queries)
- Integration vs unit testing balance
- Mocking strategies (MSW vs manual mocks)
- E2E testing with Playwright/Cypress

---

### d. TypeScript Integration

**Code Challenge:**

```typescript
// What's wrong with these type definitions?

type ButtonProps = {
  variant: 'primary' | 'secondary';
  size: 'sm' | 'lg';
  onClick: () => void;
  children: React.ReactNode;
};

function Button(props: ButtonProps) {
  return <button {...props}>{props.children}</button>;
}

// Usage:
<Button variant="primary" size="sm" type="submit" disabled>
  Submit
</Button>
```

**What to look for:**
- Identifies missing native button props (type, disabled, aria-*, etc.)
- Suggests extending React.ButtonHTMLAttributes
- Discusses prop spreading and type safety
- Mentions discriminated unions for variant-specific props

---

## 8. Code Snippets - Answer Key

### 1b. Re-renders and Control - Issues & Solutions

**Problems:**
1. `data` object is recreated every render → memo doesn't help
2. `handleClick` function is recreated every render → memo doesn't help
3. Typing in input causes ExpensiveChild to re-render even though its props haven't "logically" changed

**Solutions:**
```jsx
function Parent() {
  const [count, setCount] = useState(0);
  const [text, setText] = useState('');

  // Memoize object
  const data = useMemo(() => ({ count }), [count]);

  // Memoize callback
  const handleClick = useCallback(() => {
    setCount(c => c + 1);
  }, []);

  return (
    <div>
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <ExpensiveChild data={data} onClick={handleClick} />
    </div>
  );
}
```

---

### 2a. useEffect Dependencies - Issues & Solutions

**Problems:**
1. **Race condition**: If userId changes, old request might resolve after new one
2. **Missing cleanup**: Memory leak if component unmounts
3. **Wrong pattern in PostList**: useEffect for derived state should be useMemo
4. **Missing dependency**: sortOrder not in PostList dependencies
5. **Unnecessary filtering**: filteredPosts recalculates every render

**Solutions:**
```jsx
function UserProfile({ userId }) {
  const [user, setUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    setIsLoading(true);

    fetchUser(userId, { signal: controller.signal })
      .then(userData => {
        if (cancelled) return;
        setUser(userData);
        return fetchUserPosts(userData.id, { signal: controller.signal });
      })
      .then(postsData => {
        if (cancelled) return;
        setPosts(postsData);
        setIsLoading(false);
      })
      .catch(err => {
        if (err.name === 'AbortError') return;
        // Handle error
        setIsLoading(false);
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [userId]);

  // Use useMemo for derived state
  const filteredPosts = useMemo(
    () => posts.filter(post => post.likes > 10),
    [posts]
  );

  return isLoading ? <div>Loading...</div> : (
    <div>
      <h1>{user?.name}</h1>
      <PostList posts={filteredPosts} />
    </div>
  );
}

function PostList({ posts }) {
  const [sortOrder, setSortOrder] = useState('desc');

  // Use useMemo instead of useEffect for derived state
  const sortedPosts = useMemo(() => {
    console.log('Sorting posts...');
    return [...posts].sort((a, b) =>
      sortOrder === 'desc' ? b.date - a.date : a.date - b.date
    );
  }, [posts, sortOrder]);

  return (
    <div>
      <button onClick={() => setSortOrder(s => s === 'desc' ? 'asc' : 'desc')}>
        Toggle Sort
      </button>
      {sortedPosts.map(post => <div key={post.id}>{post.title}</div>)}
    </div>
  );
}
```

---

### 2b. useMemo/useCallback - Issues & Solutions

**Problems:**
1. `item` in handleItemClick dependencies doesn't exist in scope
2. `expensiveConfig` creates new object every render (defeats memo purpose)
3. Premature memoization without profiling
4. `Date.now()` in handleItemClick means it's not pure

**Solutions:**
```jsx
function DataDashboard({ data }) {
  const [filter, setFilter] = useState('');
  const [threshold, setThreshold] = useState(50);

  const processedData = useMemo(() => {
    console.log('Processing data...');
    return data
      .filter(item => item.name.toLowerCase().includes(filter.toLowerCase()))
      .map(item => ({
        ...item,
        score: calculateComplexScore(item),
        isHighlight: item.value > threshold
      }));
  }, [data, filter, threshold]);

  // Fix: Remove 'item' from dependencies - it's a parameter
  // Fix: Move timestamp to call-time, not definition-time
  const handleItemClick = useCallback((item) => {
    console.log('Clicked:', item);
    sendAnalytics({
      type: 'click',
      item: item,
      threshold: threshold,
      timestamp: Date.now()
    });
  }, [threshold]); // Only threshold is from closure

  // Better approach: remove useMemo entirely or memoize properly
  const config = useMemo(() => ({
    theme: 'dark',
    onItemClick: handleItemClick
  }), [handleItemClick]);

  return (
    <div>
      <input value={filter} onChange={e => setFilter(e.target.value)} />
      <input
        type="number"
        value={threshold}
        onChange={e => setThreshold(Number(e.target.value))}
      />
      <VirtualizedList
        items={processedData}
        config={config}
      />
    </div>
  );
}

// Even better: Split props to avoid config object
const VirtualizedList = memo(({ items, theme, onItemClick }) => {
  console.log('VirtualizedList rendered');
  return (
    <div data-theme={theme}>
      {items.map(item => (
        <div
          key={item.id}
          onClick={() => onItemClick(item)}
        >
          {item.name}: {item.score}
        </div>
      ))}
    </div>
  );
});
```

---

### 8d. TypeScript Integration - Solution

```typescript
// Better approach: Extend native button props
type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant: 'primary' | 'secondary';
  size: 'sm' | 'lg';
};

function Button({ variant, size, children, ...rest }: ButtonProps) {
  return (
    <button
      {...rest}
      className={`btn-${variant} btn-${size}`}
    >
      {children}
    </button>
  );
}

// Advanced: Discriminated unions for variant-specific props
type PrimaryButtonProps = {
  variant: 'primary';
  loading?: boolean;
} & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'variant'>;

type SecondaryButtonProps = {
  variant: 'secondary';
  icon?: React.ReactNode;
} & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'variant'>;

type ButtonProps = PrimaryButtonProps | SecondaryButtonProps;
```

---

## Interview Tips

1. **Listen for thought process** - The candidate's reasoning is more important than memorized answers
2. **Probe deeper** - Ask "why" and "what are the trade-offs"
3. **Code challenges** - Watch how they debug and iterate, not just the final answer
4. **Real-world scenarios** - Connect concepts to actual application development
5. **Collaboration style** - Notice how they communicate technical decisions

---

## Scoring Rubric

- **Junior**: Knows basics, can explain concepts with guidance, solves code challenges with hints
- **Mid**: Independently solves problems, understands trade-offs, connects concepts to real apps
- **Senior**: Deep understanding of internals, anticipates issues, evaluates alternatives systematically
- **Staff+**: Architects scalable solutions, mentors others, drives technical strategy

