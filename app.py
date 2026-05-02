from flask import Flask, jsonify, request
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

coords = {
    "Station_Vaddeswaram": [16.4419, 80.6226],
    "Station_BenzCircle": [16.5001, 80.6502],
    "Tadepalle_Junction": [16.4815, 80.6258],
    "Varadhi_Bridge_OldNH16": [16.4912, 80.6405],
    "Governorpet": [16.5123, 80.6156],
    "Patamata": [16.4950, 80.6600],
    "Autonagar": [16.4900, 80.6750],
    "MG_Road_Junction": [16.5080, 80.6300],
    "Labbipet": [16.5020, 80.6400],
    "Old_GGH": [16.5144, 80.6105],
    "Ayush_Hosp": [16.5185, 80.6622],
    "Manipal_Hosp": [16.4635, 80.6385],
    "Sentini_Hosp": [16.5100, 80.6700],
    "Metro_Hosp": [16.5150, 80.6300],
    "Kamineni_Hosp": [16.4800, 80.6800]
}

# Added metadata for hospitals
specialties = {
    "Old_GGH": "General Medicine",
    "Ayush_Hosp": "Cardiac Care",
    "Manipal_Hosp": "Trauma Center",
    "Sentini_Hosp": "Neurology",
    "Metro_Hosp": "Emergency",
    "Kamineni_Hosp": "Surgical"
}

graph = {}
def add_edge(u, v, d):
    if u not in graph: graph[u] = {}
    if v not in graph: graph[v] = {}
    graph[u][v] = d
    graph[v][u] = d

edges = [
    ("Station_Vaddeswaram", "Tadepalle_Junction", 3),
    ("Tadepalle_Junction", "Manipal_Hosp", 2),
    ("Tadepalle_Junction", "Varadhi_Bridge_OldNH16", 4),
    ("Varadhi_Bridge_OldNH16", "Station_BenzCircle", 2),
    ("Varadhi_Bridge_OldNH16", "Labbipet", 2),
    ("Varadhi_Bridge_OldNH16", "MG_Road_Junction", 3),
    ("Station_BenzCircle", "Labbipet", 1),
    ("Labbipet", "MG_Road_Junction", 1),
    ("MG_Road_Junction", "Governorpet", 3),
    ("Governorpet", "Old_GGH", 1),
    ("Governorpet", "Metro_Hosp", 2),
    ("Station_BenzCircle", "Patamata", 2),
    ("Patamata", "Ayush_Hosp", 3),
    ("Patamata", "Autonagar", 2),
    ("Autonagar", "Kamineni_Hosp", 2),
    ("Autonagar", "Sentini_Hosp", 2)
]

for u, v, d in edges:
    add_edge(u, v, d)

def solve_path(start, target, method):
    queue = [[start, [start], 0]]
    visited = set()
    while queue:
        curr, path, dist = queue.pop(0) if method == "BFS" else queue.pop()
        if curr == target:
            return {"path": path, "dist": dist}
        if curr not in visited:
            visited.add(curr)
            for neighbor, weight in graph.get(curr, {}).items():
                queue.append([neighbor, path + [neighbor], dist + weight])
    return None

@app.route('/navigate', methods=['POST'])
def navigate():
    data = request.json
    algo = data.get('algo', 'BFS')
    condition = data.get('condition', 'Stable Patient')
    
    stations = ["Station_Vaddeswaram", "Station_BenzCircle"]
    hospitals = ["Old_GGH", "Ayush_Hosp", "Manipal_Hosp", "Sentini_Hosp", "Metro_Hosp", "Kamineni_Hosp"]
    
    if condition == "Critical Condition":
        hospitals = ["Ayush_Hosp", "Manipal_Hosp", "Old_GGH"]

    results = []
    for s in stations:
        for h in hospitals:
            res = solve_path(s, h, algo)
            if res:
                results.append({
                    "hospital": h, 
                    "start": s, 
                    "path": res["path"], 
                    "dist": res["dist"],
                    "specialty": specialties.get(h, "General") # Added metadata
                })
    
    results.sort(key=lambda x: x["dist"])
    return jsonify({"results": results, "coords": coords})

if __name__ == '__main__':
    app.run(host='127.0.0.1', port=5001, debug=True)