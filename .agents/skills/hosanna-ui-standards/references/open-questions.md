# Open Architectural Questions

Do not silently convert these into universal rules. Resolve them from the pinned
framework source, working examples, or the framework author.

1. Which application-level specializations of `CollectionView`,
   `NavController`, and `TabController`, if any, remain supported? Current
   samples include subclasses, while the desired application architecture
   strongly prefers direct ownership and composition.
2. What is the current decision table between CollectionView, Repeater,
   GridRepeater, and ScrollView? Repeater source includes visible-item
   virtualization, while CollectionView documentation describes the canonical
   declarative full-screen system.
3. Which custom row types are supported application extension points, and which
   row/layout subclasses are framework-internal?
4. What is the full current lifecycle contract for application observables,
   notifications, native observers, and service subscriptions?
5. Which nested CollectionView compositions are intended and supported?
6. What is the exact current preference between app-config fragments, direct
   retained SceneGraph nodes, and node pools outside CollectionView?
7. When should a new aggregate controller extend `BaseAggregateView` rather than
   compose an existing NavController or TabController?
8. What is the intended IoC/service-resolution boundary versus direct platform
   globals?
9. Which historical sample apps are canonical patterns and which are
    compatibility or regression fixtures?
10. Which typed callback and `AsyncFunctionPointer` forms does each supported
    Hosanna compiler version preserve on Roku? Sibling clients may establish
    useful adapter and `create...Row` vocabulary, but their JavaScript callback
    idioms and file structure are not portable architecture evidence.

When one of these affects a task, report:

- the exact requirement;
- current source and documentation evidence;
- the smallest decision needed;
- the safe default that preserves existing framework ownership.
