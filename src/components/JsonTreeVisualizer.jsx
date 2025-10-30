import React, { useState, useRef, useEffect, useCallback } from "react";
import Tree from "react-d3-tree";
import { FaMoon, FaSun } from "react-icons/fa";

const sampleJSON = {
  "user": {
    "id": 1,
    "name": "John Doe",
    "address": {
      "city": "New York",
      "country": "USA"
    },
    "items": [
      "item1",
      "item2"
    ]
  }
};

function jsonToD3(node, key="root", path="$"){
  const isObject = typeof node === "object" && node !== null && !Array.isArray(node);
  const isArray = Array.isArray(node);
  const isPrimitive = !isObject && !isArray;
  const displayKey = key;
  if(isPrimitive){
    return {
      name: displayKey,
      attributes: { value: String(node) },
      __path: path
    };
  } else if(isArray){
    return {
      name: displayKey,
      children: node.map((item,i)=> jsonToD3(item, String(i), `${path}[${i}]`)),
      __path: path
    };
  } else {
    const children = Object.entries(node).map(([k,v])=> jsonToD3(v, k, `${path}.${k}`));
    return {
      name: displayKey,
      children,
      __path: path
    };
  }
}

export default function JsonTreeVisualizer(){
  const [jsonInput, setJsonInput] = useState(JSON.stringify(sampleJSON, null, 2));
  const [treeData, setTreeData] = useState([jsonToD3(sampleJSON,"user","$.user")]);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [isDark, setIsDark] = useState(false);
  const treeContainerRef = useRef(null);
  const [translate, setTranslate] = useState({ x: 0, y: 0 });
  const [nodeSize, setNodeSize] = useState({ x: 140, y: 80 });

  useEffect(()=>{
    const container = treeContainerRef.current;
    if(container){
      setTranslate({ x: container.clientWidth / 2, y: 60 });
    }
  },[]);

  const generateTree = ()=>{
    try{
      const parsed = JSON.parse(jsonInput);
      const rootKey = Object.keys(parsed)[0] || "root";
      const data = [ jsonToD3(parsed[rootKey], rootKey, `$.${rootKey}`) ];
      setTreeData(data);
      setError("");
    }catch(e){
      setError("Invalid JSON: " + e.message);
    }
  };

  useEffect(()=>{ generateTree(); },[]);

  const handleSearch = ()=>{
    if(!searchQuery.trim()){ setError("Please enter search query"); return; }
    setError("");
  };

  const renderNode = useCallback((rd3tProps) => {
    const { nodeDatum } = rd3tProps;
    const path = nodeDatum.__path || "";
    const match = searchQuery && path.toLowerCase().includes(searchQuery.toLowerCase());
    const isValueNode = nodeDatum.attributes && nodeDatum.attributes.value !== undefined;
    const width = 120;
    const height = isValueNode ? 60 : 48;
    const rx = 10;
    const fill = isValueNode ? "#f5a962" : (nodeDatum.name==="user" || nodeDatum.name==="address" ? "#7986cb" : "#5cb3a5");
    const stroke = match ? "#fbbf24" : "transparent";
    return (
      <g>
        <rect
          x={-width/2}
          y={-height/2}
          rx={rx}
          ry={rx}
          width={width}
          height={height}
          fill={fill}
          stroke={stroke}
          strokeWidth={match ? 4 : 0}
          style={{ filter: "drop-shadow(0 4px 6px rgba(0,0,0,0.12))" }}
        />
        <text fill={isValueNode ? "#111827" : "#fff"} fontSize="14" fontWeight="300" textAnchor="middle" dy={-6}>
          {nodeDatum.name}
        </text>
        {isValueNode && (
          <text fill="#111827" fontSize="12" textAnchor="middle" dy={14}>
            {String(nodeDatum.attributes.value)}
          </text>
        )}
      </g>
    );
  }, [searchQuery]);

  return (
    <div className={isDark ? "dark container" : "container"}>
      <div className="wrapper">
        <div>
          <h1 style={{fontSize:32, marginBottom:12}}>JSON Tree Visualizer</h1>
          <label style={{display:"block", color:"#6b7280", marginBottom:8}}>Paste or type JSON data</label>
          <textarea value={jsonInput} onChange={(e)=>setJsonInput(e.target.value)} />
          <button onClick={generateTree}>Generate Tree</button>
          {error && <div className="error">{error}</div>}
        </div>

        <div>
          <div style={{display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:12}}>
            <div className="search-section" style={{flex:1}}>
              <input value={searchQuery} onChange={(e)=>setSearchQuery(e.target.value)} placeholder="$.user.address.city" />
              <button onClick={handleSearch}>Search</button>
            </div>
            <div style={{marginLeft:12}}>
              <button className="toggle-btn" onClick={()=>setIsDark(!isDark)} aria-label="toggle">
                {isDark ? <FaSun color="#ebf230ff" /> : <FaMoon color="#6b7280" />}
              </button>
            </div>
          </div>

          <div className="tree-canvas" ref={treeContainerRef}>
            {treeData && treeData.length>0 ? (
              <div id="treeWrapper" style={{ width:"100%", height: "100%" }}>
                <Tree
                  data={treeData}
                  translate={translate}
                  nodeSize={nodeSize}
                  separation={{ siblings: 1, nonSiblings: 1 }}
                  orientation="vertical"
                  pathFunc="elbow"
                  renderCustomNodeElement={renderNode}
                  zoomable
                  zoom={0.7}
                />
              </div>
            ) : (
              <div className="placeholder">Enter valid JSON and click "Generate Tree"</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
