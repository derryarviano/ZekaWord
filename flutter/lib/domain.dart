import 'dart:math';

typedef Json = Map<String, dynamic>;

class TraceStroke {
  final List<Point<double>> points;
  final double tolerance;
  int index = 0;
  bool active = false, done = false;
  TraceStroke(List<List<num>> raw, {this.tolerance = 28}) : points = [] {
    for (var i = 0; i < raw.length; i++) {
      final p = Point(raw[i][0].toDouble(), raw[i][1].toDouble());
      if (i == 0) {
        points.add(p);
        continue;
      }
      final a = Point(raw[i - 1][0].toDouble(), raw[i - 1][1].toDouble()),
          n = max(1, (a.distanceTo(p) / 5).ceil());
      for (var j = 1; j <= n; j++) {
        points.add(Point(a.x + (p.x - a.x) * j / n, a.y + (p.y - a.y) * j / n));
      }
    }
  }
  Point<double> get cursor => points[index];
  bool start(Point<double> p) {
    active = !done && cursor.distanceTo(p) <= tolerance;
    return active;
  }

  bool move(Point<double> p) {
    if (!active || done || p.distanceTo(cursor) > tolerance * 2.4) return false;
    var best = index;
    double closest = double.infinity, travel = 0;
    for (var i = index; i < points.length; i++) {
      if (i > index) travel += points[i - 1].distanceTo(points[i]);
      if (travel > tolerance * 2.4) break;
      final distance = p.distanceTo(points[i]);
      if (distance < closest) {
        best = i;
        closest = distance;
      }
    }
    if (closest > tolerance) return false;
    index = best;
    if (index >= points.length - 2 &&
        p.distanceTo(points.last) < tolerance / 2) {
      index = points.length - 1;
      done = true;
      active = false;
    }
    return true;
  }

  void stop() {
    active = false;
  }

  void reset() {
    index = 0;
    active = false;
    done = false;
  }
}

/// Least-recently-seen questions are selected before repeats. Choices are copied.
List<Json> planRounds(
  List<Json> bank,
  Map<String, int> seen, {
  int count = 3,
  bool linked = false,
  Random? random,
}) {
  final rng = random ?? Random();
  final rows = {
    for (final q in bank) q['id']: Map<String, dynamic>.from(q),
  }.values.toList();
  if (!linked) {
    rows.shuffle(rng);
    rows.sort((a, b) => (seen[a['id']] ?? 0).compareTo(seen[b['id']] ?? 0));
  }
  return (linked ? rows : rows.take(count)).map((q) {
    if (q['choices'] is List) {
      q['choices'] =
          (q['choices'] as List)
              .map((c) => Map<String, dynamic>.from(c))
              .toList()
            ..shuffle(rng);
    }
    return q;
  }).toList();
}

class AccessPolicy {
  final Json data;
  AccessPolicy(this.data);
  bool activity(String id, bool premium) =>
      premium ||
      (data['freeGroups'] as Map).values.any((v) => (v as List).contains(id)) ||
      (data['freeFeatures'] as List).contains(id) ||
      id == 'word-board';
  bool world(String id, bool premium) =>
      premium || (data['freeWorlds'] as List).contains(id);
}

class PetState {
  String name;
  int coins, fullness, stamina, lastBrushedAt;
  bool sleeping;
  final Set<String> owned;
  final Map<String, String> equipped;
  final List<int> dirt;
  PetState({
    this.name = 'Pip',
    this.coins = 0,
    this.fullness = 65,
    this.stamina = 75,
    this.sleeping = false,
    Set<String>? owned,
    Map<String, String>? equipped,
    List<int>? dirt,
    int? lastBrushedAt,
  }) : owned = owned ?? {'mint-shirt'},
       lastBrushedAt = lastBrushedAt ?? DateTime.now().millisecondsSinceEpoch,
       equipped = equipped ?? {},
       dirt = dirt ?? [0, 0, 0];
  factory PetState.fromJson(Json j) => PetState(
    name: j['name'] ?? 'Pip',
    coins: j['coins'] ?? 0,
    fullness: j['fullness'] ?? 65,
    stamina: j['stamina'] ?? 75,
    sleeping: j['sleeping'] ?? false,
    owned: Set<String>.from(j['owned'] ?? ['mint-shirt']),
    equipped: Map<String, String>.from(j['equipped'] ?? {}),
    dirt: List<int>.from(j['dirt'] ?? [0, 0, 0]),
    lastBrushedAt: j['lastBrushedAt'],
  );
  bool feed() {
    if (sleeping || coins < 2 || fullness >= 100) return false;
    coins -= 2;
    fullness = min(100, fullness + 30);
    stamina = min(100, stamina + 20);
    return true;
  }

  bool brush(int spot, bool premium) {
    if (!premium || spot < 0 || spot >= dirt.length || dirt[spot] == 0) {
      return false;
    }
    dirt[spot] = max(0, dirt[spot] - 1);
    if (dirt.every((v) => v == 0)) {
      lastBrushedAt = DateTime.now().millisecondsSinceEpoch;
    }
    return true;
  }

  bool buy(Json item, bool premium) {
    final id = item['id'] as String, cost = item['coins'] as int;
    if (!premium || owned.contains(id) || coins < cost) return false;
    coins -= cost;
    owned.add(id);
    return true;
  }

  bool wear(Json item, bool premium) {
    if (!premium || !owned.contains(item['id'])) return false;
    if (item['id'] == 'amber-goggles') equipped.remove('head');
    if (item['slot'] == 'head' && equipped['face'] == 'amber-goggles') {
      equipped.remove('face');
    }
    final slot = item['slot'] as String;
    if (slot == 'outfit') {
      equipped.remove('top');
      equipped.remove('bottom');
    }
    if (slot == 'top' || slot == 'bottom') equipped.remove('outfit');
    if (slot == 'bag-charm' && !equipped.containsKey('bag')) return false;
    equipped[slot] = item['id'];
    return true;
  }

  Json toJson() => {
    'name': name,
    'lastBrushedAt': lastBrushedAt,
    'coins': coins,
    'fullness': fullness,
    'stamina': stamina,
    'sleeping': sleeping,
    'owned': owned.toList(),
    'equipped': equipped,
    'dirt': dirt,
  };
}

/// Orthogonal, non-crossing uppercase/lowercase connections.
class TwinBoard {
  final Json definition;
  final Map<String, List<int>> routes = {};
  String? active;
  TwinBoard(this.definition);
  int get size => definition['size'];
  List<Json> get pairs => (definition['pairs'] as List).cast<Json>();
  Json? endpoint(int cell) {
    for (final p in pairs) {
      if ((p['ends'] as List).contains(cell)) return p;
    }
    return null;
  }

  bool start(int cell) {
    final p = endpoint(cell);
    if (p == null) return false;
    active = p['id'];
    routes[active!] = [cell];
    return true;
  }

  bool move(int cell) {
    if (active == null || cell < 0 || cell >= size * size) return false;
    final route = routes[active!]!, last = route.last;
    if (cell == last) return false;
    if ((last ~/ size - cell ~/ size).abs() +
            (last % size - cell % size).abs() !=
        1) {
      return false;
    }
    final existing = route.indexOf(cell);
    if (existing >= 0) {
      route.removeRange(existing + 1, route.length);
      return true;
    }
    if (routes.entries.any((e) => e.key != active && e.value.contains(cell))) {
      return false;
    }
    final end = endpoint(cell);
    if (end != null && end['id'] != active) return false;
    if (route.length > 1 && endpoint(last) != null) return false;
    route.add(cell);
    return true;
  }

  void finish() {
    if (active == null) return;
    final route = routes[active!]!;
    if (route.length < 2 || endpoint(route.last)?['id'] != active) {
      routes.remove(active);
    }
    active = null;
  }

  bool get complete => pairs.every((p) {
    final r = routes[p['id']];
    return r != null &&
        r.length > 1 &&
        (p['ends'] as List).contains(r.first) &&
        (p['ends'] as List).contains(r.last);
  });
}
