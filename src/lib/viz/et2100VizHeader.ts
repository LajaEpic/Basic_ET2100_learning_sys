/**
 * Header C++14 inline (`et2100_viz.h`) được chèn tự động lên đầu mã nguồn người dùng
 * khi chạy chế độ trực quan hóa (Visual Execution).
 *
 * Quy chuẩn bắt buộc:
 * - Tương thích tuyệt đối C++14 (MinGW GCC 6.3.0 `-std=c++14`) và C++17 (OnlineCompiler.io / Wandbox).
 * - Không dùng cú pháp C++17 (`if constexpr`, `std::string_view`, `std::optional`, structured bindings).
 * - Ghi trace 1 dòng JSON/bước với tiền tố `__LAJA_TRACE__:` ra `std::cerr` (bảo toàn 100% `std::cout`).
 * - Giới hạn cứng `MAX_TRACE_STEPS = 250` bước và chống vòng lặp vô hạn con trỏ (`unordered_set`, tối đa 40 node).
 */

export const LAJA_TRACE_PREFIX = "__LAJA_TRACE__:";
export const MAX_TRACE_STEPS = 250;
export const MAX_VIZ_NODES = 40;

export const ET2100_VIZ_HEADER = String.raw`#ifndef ET2100_VIZ_H_INCLUDED
#define ET2100_VIZ_H_INCLUDED

#include <iostream>
#include <sstream>
#include <string>
#include <vector>
#include <stack>
#include <queue>
#include <deque>
#include <map>
#include <unordered_set>
#include <type_traits>
#include <cstdint>
#include <cmath>
#include <utility>

namespace et2100_viz {

static const int MAX_TRACE_STEPS = 250;
static const int MAX_VIZ_NODES = 40;
static const int MAX_ARR_ITEMS = 60;
static const int MAX_GRAPH_NODES = 30;

template <int N>
struct Prio : Prio<N - 1> {};

template <>
struct Prio<0> {};

inline std::string jsonEscape(const std::string& s) {
    std::string out;
    out.reserve(s.size() + 8);
    for (std::size_t i = 0; i < s.size(); ++i) {
        unsigned char c = static_cast<unsigned char>(s[i]);
        switch (c) {
            case '"':  out += "\\\""; break;
            case '\\': out += "\\\\"; break;
            case '\b': out += "\\b";  break;
            case '\f': out += "\\f";  break;
            case '\n': out += "\\n";  break;
            case '\r': out += "\\r";  break;
            case '\t': out += "\\t";  break;
            default:
                if (c < 0x20) {
                    static const char hexDigits[] = "0123456789abcdef";
                    out += "\\u00";
                    out += hexDigits[(c >> 4) & 0xF];
                    out += hexDigits[c & 0xF];
                } else {
                    out += static_cast<char>(c);
                }
                break;
        }
    }
    return out;
}

inline std::string quoteStr(const std::string& s) {
    return std::string("\"") + jsonEscape(s) + "\"";
}

inline std::string ptrAddr(const void* p) {
    if (p == nullptr) return "NULL";
    std::uintptr_t addr = reinterpret_cast<std::uintptr_t>(p);
    static const char hexDigits[] = "0123456789abcdef";
    std::string buf;
    if (addr == 0) return "0x0";
    while (addr > 0) {
        buf.push_back(hexDigits[addr & 0xF]);
        addr >>= 4;
    }
    std::string res = "0x";
    for (std::size_t i = buf.size(); i > 0; --i) {
        res.push_back(buf[i - 1]);
    }
    return res;
}

inline std::string nodeIdOf(const void* p) {
    if (p == nullptr) return "";
    return std::string("n_") + ptrAddr(p);
}

template <typename A>
inline typename std::enable_if<std::is_pointer<A>::value, const void*>::type
toConstVoid(A p) {
    return static_cast<const void*>(p);
}

template <typename A>
inline typename std::enable_if<!std::is_pointer<A>::value, const void*>::type
toConstVoid(const A&) {
    return nullptr;
}

/* --------------------- Scalar -> Display & JSON (C++14 SFINAE) --------------------- */

template <typename T>
auto streamToStrImpl(const T& v, Prio<1>)
    -> decltype(std::declval<std::ostringstream&>() << v, std::string()) {
    std::ostringstream oss;
    oss << v;
    return oss.str();
}

template <typename T>
std::string streamToStrImpl(const T&, Prio<0>) {
    return "<obj>";
}

inline std::string toDisplayStr(bool v) { return v ? "true" : "false"; }
inline std::string toDisplayStr(char c) {
    if (c >= 32 && c <= 126) {
        std::string s(1, c);
        return s;
    }
    std::ostringstream oss;
    oss << static_cast<int>(static_cast<unsigned char>(c));
    return oss.str();
}
inline std::string toDisplayStr(const std::string& s) { return s; }
inline std::string toDisplayStr(const char* s) { return s ? std::string(s) : std::string("NULL"); }
inline std::string toDisplayStr(std::nullptr_t) { return "NULL"; }

template <typename T>
typename std::enable_if<std::is_pointer<T>::value &&
                            !std::is_same<typename std::remove_cv<typename std::remove_pointer<T>::type>::type, char>::value,
                        std::string>::type
toDisplayStr(T p) {
    return ptrAddr(static_cast<const void*>(p));
}

template <typename T>
typename std::enable_if<!std::is_pointer<T>::value &&
                            !std::is_same<typename std::decay<T>::type, bool>::value &&
                            !std::is_same<typename std::decay<T>::type, char>::value &&
                            !std::is_same<typename std::decay<T>::type, std::string>::value &&
                            !std::is_same<typename std::decay<T>::type, std::nullptr_t>::value,
                        std::string>::type
toDisplayStr(const T& v) {
    return streamToStrImpl(v, Prio<1>());
}

inline std::string toJsonScalar(bool v) { return v ? "true" : "false"; }
inline std::string toJsonScalar(std::nullptr_t) { return "null"; }
inline std::string toJsonScalar(const std::string& s) { return quoteStr(s); }
inline std::string toJsonScalar(const char* s) { return s ? quoteStr(std::string(s)) : "null"; }
inline std::string toJsonScalar(char c) { return quoteStr(toDisplayStr(c)); }

template <typename T>
typename std::enable_if<std::is_integral<T>::value &&
                            !std::is_same<typename std::decay<T>::type, bool>::value &&
                            !std::is_same<typename std::decay<T>::type, char>::value,
                        std::string>::type
toJsonScalar(T v) {
    std::ostringstream oss;
    oss << v;
    if (sizeof(T) >= 8) {
        long double dv = static_cast<long double>(v);
        if (dv > 9007199254740991.0L || dv < -9007199254740991.0L) {
            return quoteStr(oss.str());
        }
    }
    return oss.str();
}

template <typename T>
typename std::enable_if<std::is_floating_point<T>::value, std::string>::type
toJsonScalar(T v) {
    if (std::isnan(v)) return "\"NaN\"";
    if (std::isinf(v)) return v > 0 ? "\"+Inf\"" : "\"-Inf\"";
    std::ostringstream oss;
    oss << v;
    return oss.str();
}

template <typename T>
typename std::enable_if<std::is_pointer<T>::value &&
                            !std::is_same<typename std::remove_cv<typename std::remove_pointer<T>::type>::type, char>::value,
                        std::string>::type
toJsonScalar(T p) {
    if (p == nullptr) return "null";
    return quoteStr(ptrAddr(static_cast<const void*>(p)));
}

template <typename T>
typename std::enable_if<!std::is_arithmetic<T>::value &&
                            !std::is_pointer<T>::value &&
                            !std::is_same<typename std::decay<T>::type, std::string>::value &&
                            !std::is_same<typename std::decay<T>::type, std::nullptr_t>::value,
                        std::string>::type
toJsonScalar(const T& v) {
    return quoteStr(streamToStrImpl(v, Prio<1>()));
}

/* --------------------- Args Formatter (C++14 Variadic) --------------------- */

inline std::string formatArgs(const std::string& s) { return s; }
inline std::string formatArgs(const char* s) { return s ? std::string(s) : std::string(); }

inline std::string argsStr() { return ""; }

template <typename V>
inline std::string argsStr(const char* k, const V& v) {
    return std::string(k) + "=" + toDisplayStr(v);
}

template <typename V, typename... Rest>
inline std::string argsStr(const char* k, const V& v, const Rest&... rest) {
    return std::string(k) + "=" + toDisplayStr(v) + ", " + argsStr(rest...);
}

/* --------------------- Global Trace State & Mức 1 --------------------- */

struct CallFrameEntry {
    std::string funcName;
    std::string args;
    std::string returnVal;
};

struct TraceState {
    int stepCount;
    bool truncated;
    bool truncatedEmitted;
    int lastLine;
    std::map<std::string, std::string> vars;
    std::vector<CallFrameEntry> callStack;
    std::string activeSnapshotJson;
    std::map<std::string, std::string> snapshots;
    std::string activeSnapshotKey;

    TraceState() : stepCount(0), truncated(false), truncatedEmitted(false), lastLine(0) {}
};

inline TraceState& state() {
    static TraceState s;
    return s;
}

inline void setSnapshot(const char* name, const std::string& json) {
    TraceState& st = state();
    st.activeSnapshotJson = json;
    std::string key = (name && name[0] != '\0') ? std::string(name) : std::string("main");
    st.snapshots[key] = json;
    st.activeSnapshotKey = key;
}

inline void emitTruncatedOnce() {
    TraceState& st = state();
    st.truncated = true;
    if (!st.truncatedEmitted) {
        st.truncatedEmitted = true;
        std::cerr << "__LAJA_TRACE__:{\"truncated\":true,\"maxSteps\":"
                  << MAX_TRACE_STEPS << "}\n";
    }
}

inline void flushStep(int origLine, const char* iterLabel, const char* desc) {
    TraceState& st = state();
    if (st.truncated) return;
    if (st.stepCount >= MAX_TRACE_STEPS) {
        emitTruncatedOnce();
        return;
    }

    st.stepCount += 1;
    if (origLine > 0) {
        st.lastLine = origLine;
    }

    std::string iterStr = (iterLabel && iterLabel[0] != '\0')
                              ? std::string(iterLabel)
                              : (std::string("Bước ") + toDisplayStr(st.stepCount));
    std::string descStr = (desc && desc[0] != '\0')
                              ? std::string(desc)
                              : (std::string("Thực thi dòng ") + toDisplayStr(st.lastLine));

    std::ostringstream oss;
    oss << "__LAJA_TRACE__:{"
        << "\"step\":" << st.stepCount
        << ",\"line\":" << st.lastLine
        << ",\"iter\":" << quoteStr(iterStr)
        << ",\"desc\":" << quoteStr(descStr)
        << ",\"vars\":{";

    bool firstVar = true;
    for (std::map<std::string, std::string>::const_iterator it = st.vars.begin();
         it != st.vars.end(); ++it) {
        if (!firstVar) oss << ",";
        firstVar = false;
        oss << quoteStr(it->first) << ":" << it->second;
    }
    oss << "},\"stack\":[";

    for (std::size_t i = 0; i < st.callStack.size(); ++i) {
        if (i > 0) oss << ",";
        oss << "{\"fn\":" << quoteStr(st.callStack[i].funcName)
            << ",\"args\":" << quoteStr(st.callStack[i].args);
        if (!st.callStack[i].returnVal.empty()) {
            oss << ",\"ret\":" << quoteStr(st.callStack[i].returnVal);
        }
        oss << "}";
    }
    oss << "]";

    if (!st.activeSnapshotJson.empty()) {
        oss << ",\"snap\":" << st.activeSnapshotJson;
    }
    if (st.snapshots.size() > 1) {
        oss << ",\"snaps\":[";
        int emitted = 0;
        if (!st.activeSnapshotKey.empty()) {
            std::map<std::string, std::string>::const_iterator activeIt = st.snapshots.find(st.activeSnapshotKey);
            if (activeIt != st.snapshots.end() && !activeIt->second.empty()) {
                oss << activeIt->second;
                emitted += 1;
            }
        }
        for (std::map<std::string, std::string>::const_iterator it = st.snapshots.begin();
             it != st.snapshots.end() && emitted < 6; ++it) {
            if (it->first == st.activeSnapshotKey || it->second.empty()) continue;
            if (emitted > 0) oss << ",";
            oss << it->second;
            emitted += 1;
        }
        oss << "]";
    }
    oss << "}\n";

    std::cerr << oss.str();
}

template <typename T>
inline void recordVar(const char* name, const T& val) {
    TraceState& st = state();
    if (st.truncated || !name) return;
    st.vars[std::string(name)] = toJsonScalar(val);
}

struct ScopeGuard {
    bool pushed;
    std::map<std::string, std::string> savedVars;

    ScopeGuard(const char* funcName, const std::string& args, int origLine = 0) : pushed(false) {
        TraceState& st = state();
        if (st.truncated) return;
        savedVars = st.vars;
        CallFrameEntry entry;
        entry.funcName = funcName ? std::string(funcName) : std::string("fn");
        entry.args = args;
        st.callStack.push_back(entry);
        pushed = true;
        if (origLine > 0) {
            std::string desc = std::string("Gọi hàm ") + entry.funcName + "(" + entry.args + ")";
            flushStep(origLine, entry.funcName.c_str(), desc.c_str());
        }
    }

    ~ScopeGuard() {
        if (!pushed) return;
        TraceState& st = state();
        if (!st.callStack.empty()) {
            st.callStack.pop_back();
        }
        st.vars = savedVars;
    }
};

/* --------------------- SFINAE Field Extractors (ET2100 Conventions) --------------------- */

template <typename T>
auto getNodeValueJson(const T& n, Prio<6>) -> decltype(n.info, std::string()) {
    return toJsonScalar(n.info);
}
template <typename T>
auto getNodeValueJson(const T& n, Prio<5>) -> decltype(n.data, std::string()) {
    return toJsonScalar(n.data);
}
template <typename T>
auto getNodeValueJson(const T& n, Prio<4>) -> decltype(n.val, std::string()) {
    return toJsonScalar(n.val);
}
template <typename T>
auto getNodeValueJson(const T& n, Prio<3>) -> decltype(n.value, std::string()) {
    return toJsonScalar(n.value);
}
template <typename T>
auto getNodeValueJson(const T& n, Prio<2>) -> decltype(n.key, std::string()) {
    return toJsonScalar(n.key);
}
template <typename T>
auto getNodeValueJson(const T& n, Prio<1>) -> decltype(n.Key, std::string()) {
    return toJsonScalar(n.Key);
}
template <typename T>
std::string getNodeValueJson(const T&, Prio<0>) {
    return "\"?\"";
}

/* Linked list next / prev */
template <typename T>
auto getNextPtr(const T* p, Prio<3>) -> decltype(static_cast<const T*>(p->next)) {
    return static_cast<const T*>(p->next);
}
template <typename T>
auto getNextPtr(const T* p, Prio<2>) -> decltype(static_cast<const T*>(p->Next)) {
    return static_cast<const T*>(p->Next);
}
template <typename T>
auto getNextPtr(const T* p, Prio<1>) -> decltype(static_cast<const T*>(p->RP)) {
    return static_cast<const T*>(p->RP);
}
template <typename T>
const T* getNextPtr(const T*, Prio<0>) {
    return nullptr;
}

template <typename T>
auto getPrevPtr(const T* p, Prio<3>) -> decltype(static_cast<const T*>(p->prev)) {
    return static_cast<const T*>(p->prev);
}
template <typename T>
auto getPrevPtr(const T* p, Prio<2>) -> decltype(static_cast<const T*>(p->Prev)) {
    return static_cast<const T*>(p->Prev);
}
template <typename T>
auto getPrevPtr(const T* p, Prio<1>) -> decltype(static_cast<const T*>(p->LP)) {
    return static_cast<const T*>(p->LP);
}
template <typename T>
const T* getPrevPtr(const T*, Prio<0>) {
    return nullptr;
}

template <typename T>
auto hasPrevFieldImpl(const T* p, Prio<3>) -> decltype(p->prev, std::true_type()) {
    return std::true_type();
}
template <typename T>
auto hasPrevFieldImpl(const T* p, Prio<2>) -> decltype(p->Prev, std::true_type()) {
    return std::true_type();
}
template <typename T>
auto hasPrevFieldImpl(const T* p, Prio<1>) -> decltype(p->LP, p->RP, std::true_type()) {
    return std::true_type();
}
template <typename T>
std::false_type hasPrevFieldImpl(const T*, Prio<0>) {
    return std::false_type();
}

/* Tree left / right / LP / RP */
template <typename T>
auto getLeftPtr(const T* p, Prio<3>) -> decltype(static_cast<const T*>(p->left)) {
    return static_cast<const T*>(p->left);
}
template <typename T>
auto getLeftPtr(const T* p, Prio<2>) -> decltype(static_cast<const T*>(p->LP)) {
    return static_cast<const T*>(p->LP);
}
template <typename T>
auto getLeftPtr(const T* p, Prio<1>) -> decltype(static_cast<const T*>(p->Left)) {
    return static_cast<const T*>(p->Left);
}
template <typename T>
const T* getLeftPtr(const T*, Prio<0>) {
    return nullptr;
}

template <typename T>
auto getRightPtr(const T* p, Prio<3>) -> decltype(static_cast<const T*>(p->right)) {
    return static_cast<const T*>(p->right);
}
template <typename T>
auto getRightPtr(const T* p, Prio<2>) -> decltype(static_cast<const T*>(p->RP)) {
    return static_cast<const T*>(p->RP);
}
template <typename T>
auto getRightPtr(const T* p, Prio<1>) -> decltype(static_cast<const T*>(p->Right)) {
    return static_cast<const T*>(p->Right);
}
template <typename T>
const T* getRightPtr(const T*, Prio<0>) {
    return nullptr;
}

template <typename T>
auto getHeightField(const T* p, Prio<1>) -> decltype(static_cast<int>(p->height)) {
    return static_cast<int>(p->height);
}
template <typename T>
int getHeightField(const T*, Prio<0>) {
    return -1;
}

template <typename T>
auto hasTreeBranchFieldImpl(const T* p, Prio<3>) -> decltype(p->left, p->right, std::true_type()) {
    return std::true_type();
}
template <typename T>
auto hasTreeBranchFieldImpl(const T* p, Prio<2>) -> decltype(p->LP, p->RP, std::true_type()) {
    return std::true_type();
}
template <typename T>
auto hasTreeBranchFieldImpl(const T* p, Prio<1>) -> decltype(p->Left, p->Right, std::true_type()) {
    return std::true_type();
}
template <typename T>
std::false_type hasTreeBranchFieldImpl(const T*, Prio<0>) {
    return std::false_type();
}

template <typename T>
auto hasListNextFieldImpl(const T* p, Prio<3>) -> decltype(p->next, std::true_type()) {
    return std::true_type();
}
template <typename T>
auto hasListNextFieldImpl(const T* p, Prio<2>) -> decltype(p->Next, std::true_type()) {
    return std::true_type();
}
template <typename T>
auto hasListNextFieldImpl(const T* p, Prio<1>) -> decltype(p->RP, std::true_type()) {
    return std::true_type();
}
template <typename T>
std::false_type hasListNextFieldImpl(const T*, Prio<0>) {
    return std::false_type();
}

/* --------------------- Mức 2: Array / Vector Snapshot --------------------- */

template <typename T>
inline void captureArray1D(const char* name, const T* data, int n, int hi1, int hi2, bool isSwap = false) {
    TraceState& st = state();
    if (st.truncated) return;
    if (!data || n < 0) n = 0;
    int limit = n < MAX_ARR_ITEMS ? n : MAX_ARR_ITEMS;

    std::ostringstream oss;
    oss << "{\"kind\":\"array\",\"label\":" << quoteStr(name ? name : "arr") << ",\"items\":[";
    for (int i = 0; i < limit; ++i) {
        if (i > 0) oss << ",";
        const char* cellState = "default";
        if (i == hi1 || i == hi2) {
            if (isSwap && hi1 >= 0 && hi2 >= 0 && hi1 != hi2) {
                cellState = "swapping";
            } else if (hi1 >= 0 && hi2 >= 0 && hi1 != hi2) {
                cellState = "comparing";
            } else {
                cellState = "active";
            }
        }
        oss << "{\"value\":" << toJsonScalar(data[i])
            << ",\"state\":" << quoteStr(cellState) << "}";
    }
    oss << "]";
    if (isSwap && hi1 >= 0 && hi2 >= 0 && hi1 < limit && hi2 < limit && hi1 != hi2) {
        oss << ",\"swapPair\":[" << hi1 << "," << hi2 << "]";
    }
    oss << ",\"pointers\":[";
    bool firstPtr = true;
    if (hi1 >= 0 && hi1 < limit) {
        oss << "{\"name\":\"i\",\"target\":" << hi1 << "}";
        firstPtr = false;
    }
    if (hi2 >= 0 && hi2 < limit && hi2 != hi1) {
        if (!firstPtr) oss << ",";
        oss << "{\"name\":\"j\",\"target\":" << hi2 << "}";
    }
    oss << "]}";
    setSnapshot(name, oss.str());
}

template <typename T>
inline void captureArray(const char* name, const std::vector<T>& vec, int n, int hi1, int hi2, bool isSwap = false) {
    int sz = static_cast<int>(vec.size());
    int effN = (n < 0 || n > sz) ? sz : n;
    captureArray1D(name, effN > 0 ? &vec[0] : static_cast<const T*>(nullptr), effN, hi1, hi2, isSwap);
}

inline void captureArray(const char* name, const std::vector<bool>& vec, int n, int hi1, int hi2, bool isSwap = false) {
    int sz = static_cast<int>(vec.size());
    int effN = (n < 0 || n > sz) ? sz : n;
    int limit = effN < MAX_ARR_ITEMS ? effN : MAX_ARR_ITEMS;
    std::vector<int> tmp;
    tmp.reserve(static_cast<std::size_t>(limit));
    for (int i = 0; i < limit; ++i) {
        tmp.push_back(vec[static_cast<std::size_t>(i)] ? 1 : 0);
    }
    captureArray1D(name, tmp.empty() ? static_cast<const int*>(nullptr) : &tmp[0], limit, hi1, hi2, isSwap);
}

template <typename T>
inline void captureArray(const char* name, const std::vector<std::vector<T>>& mat, int n, int hi1, int hi2, bool = false) {
    TraceState& st = state();
    if (st.truncated) return;
    int rows = static_cast<int>(mat.size());
    if (n >= 0 && n < rows) rows = n;
    if (rows > 12) rows = 12;

    std::ostringstream oss;
    oss << "{\"kind\":\"array\",\"label\":" << quoteStr(name ? name : "matrix") << ",\"matrix\":[";
    for (int r = 0; r < rows; ++r) {
        if (r > 0) oss << ",";
        oss << "[";
        int cols = static_cast<int>(mat[static_cast<std::size_t>(r)].size());
        if (cols > 12) cols = 12;
        for (int c = 0; c < cols; ++c) {
            if (c > 0) oss << ",";
            const char* cellState = (r == hi1 && c == hi2) ? "active" : "default";
            oss << "{\"value\":" << toJsonScalar(mat[static_cast<std::size_t>(r)][static_cast<std::size_t>(c)])
                << ",\"state\":" << quoteStr(cellState) << "}";
        }
        oss << "]";
    }
    oss << "]}";
    setSnapshot(name, oss.str());
}

template <typename T, std::size_t N>
inline typename std::enable_if<!std::is_array<T>::value, void>::type
captureArray(const char* name, const T (&arr)[N], int n, int hi1, int hi2, bool isSwap = false) {
    int cap = static_cast<int>(N);
    int effN = (n < 0 || n > cap) ? cap : n;
    captureArray1D(name, arr, effN, hi1, hi2, isSwap);
}

template <typename T, std::size_t R, std::size_t C>
inline void captureArray(const char* name, const T (&mat)[R][C], int n, int hi1, int hi2, bool = false) {
    TraceState& st = state();
    if (st.truncated) return;
    int rows = static_cast<int>(R);
    if (n >= 0 && n < rows) rows = n;
    if (rows > 12) rows = 12;
    int cols = static_cast<int>(C);
    if (n >= 0 && n < cols) cols = n;
    if (cols > 12) cols = 12;

    std::ostringstream oss;
    oss << "{\"kind\":\"array\",\"label\":" << quoteStr(name ? name : "matrix") << ",\"matrix\":[";
    for (int r = 0; r < rows; ++r) {
        if (r > 0) oss << ",";
        oss << "[";
        for (int c = 0; c < cols; ++c) {
            if (c > 0) oss << ",";
            const char* cellState = (r == hi1 && c == hi2) ? "active" : "default";
            oss << "{\"value\":" << toJsonScalar(mat[r][c])
                << ",\"state\":" << quoteStr(cellState) << "}";
        }
        oss << "]";
    }
    oss << "]}";
    setSnapshot(name, oss.str());
}

template <typename T>
inline typename std::enable_if<std::is_pointer<T>::value, void>::type
captureArray(const char* name, T ptr, int n, int hi1, int hi2, bool isSwap = false) {
    captureArray1D(name, ptr, n, hi1, hi2, isSwap);
}

template <typename T>
inline typename std::enable_if<!std::is_pointer<T>::value && !std::is_array<T>::value, void>::type
captureArray(const char*, const T&, int, int, int, bool = false) {
    // Fallback an toàn cho kiểu không phải mảng
}

/* --------------------- Mức 2: Linked List Snapshot (Cycle-Safe) --------------------- */

template <typename T>
inline void captureListPtrImpl(const char* name, const T* headPtr, const void* activePtr, std::true_type) {
    TraceState& st = state();
    if (st.truncated) return;

    std::unordered_set<const void*> visited;
    std::vector<const T*> ordered;
    ordered.reserve(16);

    bool isCircular = false;
    const T* curr = headPtr;
    while (curr != nullptr && static_cast<int>(ordered.size()) < MAX_VIZ_NODES) {
        const void* addr = static_cast<const void*>(curr);
        if (visited.count(addr) > 0) {
            isCircular = true;
            break;
        }
        visited.insert(addr);
        ordered.push_back(curr);
        curr = getNextPtr(curr, Prio<3>());
    }

    bool isDoubly = decltype(hasPrevFieldImpl(headPtr, Prio<3>()))::value;
    const char* variant = isCircular ? "circular" : (isDoubly ? "doubly" : "singly");

    std::ostringstream oss;
    oss << "{\"kind\":\"linked_list\",\"label\":" << quoteStr(name ? name : "head")
        << ",\"variant\":" << quoteStr(variant)
        << ",\"headId\":" << (headPtr ? quoteStr(nodeIdOf(headPtr)) : "null")
        << ",\"nodes\":[";

    for (std::size_t i = 0; i < ordered.size(); ++i) {
        if (i > 0) oss << ",";
        const T* node = ordered[i];
        const T* nxt = getNextPtr(node, Prio<3>());
        const T* prv = isDoubly ? getPrevPtr(node, Prio<3>()) : nullptr;

        std::string nextIdJson = "null";
        if (nxt != nullptr && visited.count(static_cast<const void*>(nxt)) > 0) {
            nextIdJson = quoteStr(nodeIdOf(nxt));
        }

        std::string prevIdJson = "null";
        if (prv != nullptr && visited.count(static_cast<const void*>(prv)) > 0) {
            prevIdJson = quoteStr(nodeIdOf(prv));
        }

        const char* nState = (static_cast<const void*>(node) == activePtr) ? "active" : "default";
        oss << "{\"id\":" << quoteStr(nodeIdOf(node))
            << ",\"info\":" << getNodeValueJson(*node, Prio<6>())
            << ",\"nextId\":" << nextIdJson;
        if (isDoubly) {
            oss << ",\"prevId\":" << prevIdJson;
        }
        oss << ",\"state\":" << quoteStr(nState)
            << ",\"address\":" << quoteStr(ptrAddr(node)) << "}";
    }
    oss << "],\"pointers\":[";
    bool firstPtr = true;
    if (headPtr != nullptr) {
        oss << "{\"name\":" << quoteStr(name ? name : "head")
            << ",\"target\":" << quoteStr(nodeIdOf(headPtr)) << "}";
        firstPtr = false;
    }
    if (activePtr != nullptr && visited.count(activePtr) > 0 &&
        activePtr != static_cast<const void*>(headPtr)) {
        if (!firstPtr) oss << ",";
        oss << "{\"name\":\"P\",\"target\":" << quoteStr(nodeIdOf(activePtr)) << "}";
    }
    oss << "]}";
    setSnapshot(name, oss.str());
}

template <typename T>
inline void captureListPtrImpl(const char*, const T*, const void*, std::false_type) {
    // Kiểu con trỏ không có trường next/RP
}

template <typename T, typename A>
inline void captureList(const char* name, const T* headPtr, const A& activePtr) {
    typedef decltype(hasListNextFieldImpl(headPtr, Prio<3>())) HasNextTag;
    captureListPtrImpl(name, headPtr, toConstVoid(activePtr), HasNextTag());
}

template <typename T, typename U>
inline typename std::enable_if<!std::is_pointer<T>::value, void>::type
captureList(const char*, const T&, const U&) {
    // Fallback an toàn nếu tham số không phải con trỏ node
}

/* --------------------- Mức 2: Binary Tree / BST / AVL Snapshot (Cycle-Safe) --------------------- */

template <typename T>
inline void captureTreePtrImpl(const char* name, const T* rootPtr, const void* activePtr, std::true_type) {
    TraceState& st = state();
    if (st.truncated) return;

    std::unordered_set<const void*> visited;
    std::vector<const T*> ordered;
    std::queue<const T*> q;

    if (rootPtr != nullptr) {
        visited.insert(static_cast<const void*>(rootPtr));
        q.push(rootPtr);
    }

    while (!q.empty() && static_cast<int>(ordered.size()) < MAX_VIZ_NODES) {
        const T* curr = q.front();
        q.pop();
        ordered.push_back(curr);

        const T* l = getLeftPtr(curr, Prio<3>());
        const T* r = getRightPtr(curr, Prio<3>());

        if (l != nullptr && visited.count(static_cast<const void*>(l)) == 0 &&
            static_cast<int>(visited.size()) < MAX_VIZ_NODES) {
            visited.insert(static_cast<const void*>(l));
            q.push(l);
        }
        if (r != nullptr && visited.count(static_cast<const void*>(r)) == 0 &&
            static_cast<int>(visited.size()) < MAX_VIZ_NODES) {
            visited.insert(static_cast<const void*>(r));
            q.push(r);
        }
    }

    std::ostringstream oss;
    oss << "{\"kind\":\"tree\",\"label\":" << quoteStr(name ? name : "root")
        << ",\"variant\":\"binary\""
        << ",\"rootId\":" << (rootPtr ? quoteStr(nodeIdOf(rootPtr)) : "null")
        << ",\"nodes\":[";

    for (std::size_t i = 0; i < ordered.size(); ++i) {
        if (i > 0) oss << ",";
        const T* node = ordered[i];
        const T* l = getLeftPtr(node, Prio<3>());
        const T* r = getRightPtr(node, Prio<3>());

        std::string leftIdJson = (l && visited.count(static_cast<const void*>(l)) > 0)
                                     ? quoteStr(nodeIdOf(l))
                                     : "null";
        std::string rightIdJson = (r && visited.count(static_cast<const void*>(r)) > 0)
                                      ? quoteStr(nodeIdOf(r))
                                      : "null";

        const char* nState = (static_cast<const void*>(node) == activePtr) ? "active" : "default";
        oss << "{\"id\":" << quoteStr(nodeIdOf(node))
            << ",\"value\":" << getNodeValueJson(*node, Prio<6>())
            << ",\"leftId\":" << leftIdJson
            << ",\"rightId\":" << rightIdJson;

        int h = getHeightField(node, Prio<1>());
        if (h >= 0) {
            oss << ",\"height\":" << h;
        }
        oss << ",\"state\":" << quoteStr(nState) << "}";
    }
    oss << "],\"pointers\":[";
    bool firstPtr = true;
    if (rootPtr != nullptr) {
        oss << "{\"name\":" << quoteStr(name ? name : "root")
            << ",\"target\":" << quoteStr(nodeIdOf(rootPtr)) << "}";
        firstPtr = false;
    }
    if (activePtr != nullptr && visited.count(activePtr) > 0 &&
        activePtr != static_cast<const void*>(rootPtr)) {
        if (!firstPtr) oss << ",";
        oss << "{\"name\":\"P\",\"target\":" << quoteStr(nodeIdOf(activePtr)) << "}";
    }
    oss << "]}";
    setSnapshot(name, oss.str());
}

template <typename T>
inline void captureTreePtrImpl(const char*, const T*, const void*, std::false_type) {
    // Kiểu con trỏ không có nhánh left/right hoặc LP/RP
}

template <typename T, typename A>
inline void captureTree(const char* name, const T* rootPtr, const A& activePtr) {
    typedef decltype(hasTreeBranchFieldImpl(rootPtr, Prio<3>())) HasTreeTag;
    captureTreePtrImpl(name, rootPtr, toConstVoid(activePtr), HasTreeTag());
}

template <typename T, typename U>
inline typename std::enable_if<!std::is_pointer<T>::value, void>::type
captureTree(const char*, const T&, const U&) {
    // Fallback an toàn
}

/* --------------------- Mức 2: Stack / Queue / Priority Queue Snapshot --------------------- */

inline void emitStackQueueItems(const char* kind, const char* name, const std::vector<std::string>& jsonVals) {
    TraceState& st = state();
    if (st.truncated) return;
    std::string kStr = kind ? std::string(kind) : std::string("stack");
    if (kStr != "stack" && kStr != "queue" && kStr != "priority_queue") {
        kStr = "stack";
    }

    std::ostringstream oss;
    oss << "{\"kind\":\"stack_queue\",\"label\":" << quoteStr(name ? name : kStr.c_str())
        << ",\"variant\":" << quoteStr(kStr)
        << ",\"items\":[";
    std::size_t limit = jsonVals.size() < static_cast<std::size_t>(MAX_VIZ_NODES)
                            ? jsonVals.size()
                            : static_cast<std::size_t>(MAX_VIZ_NODES);
    for (std::size_t i = 0; i < limit; ++i) {
        if (i > 0) oss << ",";
        bool isActive = (kStr == "stack") ? (i + 1 == limit) : (i == 0);
        oss << "{\"id\":\"sq_" << i << "\",\"value\":" << jsonVals[i]
            << ",\"state\":" << quoteStr(isActive ? "active" : "default") << "}";
    }
    oss << "],\"lastAction\":\"none\",\"pointers\":[";
    if (limit > 0) {
        if (kStr == "stack") {
            oss << "{\"name\":\"top\",\"target\":\"sq_" << (limit - 1) << "\"}";
        } else {
            oss << "{\"name\":\"F\",\"target\":\"sq_0\"}";
            if (limit > 1) {
                oss << ",{\"name\":\"R\",\"target\":\"sq_" << (limit - 1) << "\"}";
            }
        }
    }
    oss << "]}";
    setSnapshot(name, oss.str());
}

template <typename T, typename C>
struct StackInspector : public std::stack<T, C> {
    static const C& container(const std::stack<T, C>& s) {
        return static_cast<const StackInspector&>(s).*(&StackInspector::c);
    }
};

template <typename T, typename C>
struct QueueInspector : public std::queue<T, C> {
    static const C& container(const std::queue<T, C>& q) {
        return static_cast<const QueueInspector&>(q).*(&QueueInspector::c);
    }
};

template <typename T, typename C, typename Comp>
struct PqInspector : public std::priority_queue<T, C, Comp> {
    static const C& container(const std::priority_queue<T, C, Comp>& pq) {
        return static_cast<const PqInspector&>(pq).*(&PqInspector::c);
    }
};

template <typename T, typename C>
inline void captureStackQueue(const char* kind, const char* name, const std::stack<T, C>& s) {
    const C& c = StackInspector<T, C>::container(s);
    std::vector<std::string> vals;
    for (typename C::const_iterator it = c.begin();
         it != c.end() && static_cast<int>(vals.size()) < MAX_VIZ_NODES; ++it) {
        vals.push_back(toJsonScalar(*it));
    }
    emitStackQueueItems(kind ? kind : "stack", name, vals);
}

template <typename T, typename C>
inline void captureStackQueue(const char* kind, const char* name, const std::queue<T, C>& q) {
    const C& c = QueueInspector<T, C>::container(q);
    std::vector<std::string> vals;
    for (typename C::const_iterator it = c.begin();
         it != c.end() && static_cast<int>(vals.size()) < MAX_VIZ_NODES; ++it) {
        vals.push_back(toJsonScalar(*it));
    }
    emitStackQueueItems(kind ? kind : "queue", name, vals);
}

template <typename T, typename C, typename Comp>
inline void captureStackQueue(const char* kind, const char* name, const std::priority_queue<T, C, Comp>& pq) {
    const C& c = PqInspector<T, C, Comp>::container(pq);
    std::vector<std::string> vals;
    for (typename C::const_iterator it = c.begin();
         it != c.end() && static_cast<int>(vals.size()) < MAX_VIZ_NODES; ++it) {
        vals.push_back(toJsonScalar(*it));
    }
    emitStackQueueItems(kind ? kind : "priority_queue", name, vals);
}

template <typename T>
inline void captureStackQueue(const char* kind, const char* name, const std::vector<T>& v) {
    std::vector<std::string> vals;
    for (std::size_t i = 0; i < v.size() && static_cast<int>(vals.size()) < MAX_VIZ_NODES; ++i) {
        vals.push_back(toJsonScalar(v[i]));
    }
    emitStackQueueItems(kind, name, vals);
}

template <typename T>
inline void captureStackQueue(const char* kind, const char* name, const std::deque<T>& d) {
    std::vector<std::string> vals;
    for (std::size_t i = 0; i < d.size() && static_cast<int>(vals.size()) < MAX_VIZ_NODES; ++i) {
        vals.push_back(toJsonScalar(d[i]));
    }
    emitStackQueueItems(kind, name, vals);
}

template <typename T>
inline void captureStackQueuePtrImpl(const char* kind, const char* name, const T* headPtr, std::true_type) {
    std::unordered_set<const void*> visited;
    std::vector<std::string> vals;
    const T* curr = headPtr;
    while (curr != nullptr && static_cast<int>(vals.size()) < MAX_VIZ_NODES) {
        const void* addr = static_cast<const void*>(curr);
        if (visited.count(addr) > 0) break;
        visited.insert(addr);
        vals.push_back(getNodeValueJson(*curr, Prio<6>()));
        curr = getNextPtr(curr, Prio<3>());
    }
    std::string kStr = kind ? std::string(kind) : std::string("stack");
    if (kStr == "stack" && vals.size() > 1) {
        // Danh sách liên kết lưu top ở head -> đảo lại để đáy ở index 0, đỉnh ở cuối
        for (std::size_t i = 0, j = vals.size() - 1; i < j; ++i, --j) {
            std::swap(vals[i], vals[j]);
        }
    }
    emitStackQueueItems(kind, name, vals);
}

template <typename T>
inline void captureStackQueuePtrImpl(const char*, const char*, const T*, std::false_type) {}

template <typename T>
inline void captureStackQueue(const char* kind, const char* name, const T* headPtr) {
    typedef decltype(hasListNextFieldImpl(headPtr, Prio<3>())) HasNextTag;
    captureStackQueuePtrImpl(kind, name, headPtr, HasNextTag());
}

template <typename T>
auto captureStackQueueStructImpl(const char* kind, const char* name, const T& obj, Prio<4>)
    -> decltype(obj.F->next, void()) {
    captureStackQueue(kind, name, obj.F);
}
template <typename T>
auto captureStackQueueStructImpl(const char* kind, const char* name, const T& obj, Prio<3>)
    -> decltype(obj.front->next, void()) {
    captureStackQueue(kind, name, obj.front);
}
template <typename T>
auto captureStackQueueStructImpl(const char* kind, const char* name, const T& obj, Prio<2>)
    -> decltype(obj.top->next, void()) {
    captureStackQueue(kind, name, obj.top);
}
template <typename T>
auto captureStackQueueStructImpl(const char* kind, const char* name, const T& obj, Prio<1>)
    -> decltype(obj.head->next, void()) {
    captureStackQueue(kind, name, obj.head);
}
template <typename T>
inline void captureStackQueueStructImpl(const char*, const char*, const T&, Prio<0>) {
    // Fallback an toàn cho struct tùy chỉnh chưa khớp
}

template <typename T>
inline typename std::enable_if<!std::is_pointer<T>::value, void>::type
captureStackQueue(const char* kind, const char* name, const T& obj) {
    captureStackQueueStructImpl(kind, name, obj, Prio<4>());
}

/* --------------------- Mức 2: Graph Snapshot (Adjacency List) --------------------- */

inline bool isVisitedAt(const std::vector<bool>& vis, int idx) {
    return idx >= 0 && static_cast<std::size_t>(idx) < vis.size() && vis[static_cast<std::size_t>(idx)];
}

template <typename V>
inline bool isVisitedAt(const std::vector<V>& vis, int idx) {
    return idx >= 0 && static_cast<std::size_t>(idx) < vis.size() && vis[static_cast<std::size_t>(idx)] != 0;
}

template <typename V>
inline bool isVisitedAt(const V* vis, int idx) {
    return vis != nullptr && idx >= 0 && vis[idx] != 0;
}

inline bool isVisitedAt(std::nullptr_t, int) {
    return false;
}

template <typename Vis>
inline void captureGraph(const char* name, const std::vector<std::vector<int>>& adj, const Vis& visited, int current) {
    TraceState& st = state();
    if (st.truncated) return;
    int n = static_cast<int>(adj.size());
    if (n > MAX_GRAPH_NODES) n = MAX_GRAPH_NODES;

    std::ostringstream oss;
    oss << "{\"kind\":\"graph\",\"label\":" << quoteStr(name ? name : "graph")
        << ",\"directed\":true,\"weighted\":false,\"nodes\":[";
    for (int i = 0; i < n; ++i) {
        if (i > 0) oss << ",";
        const char* nState = (i == current) ? "active" : (isVisitedAt(visited, i) ? "visited" : "default");
        oss << "{\"id\":\"" << i << "\",\"label\":" << i << ",\"state\":" << quoteStr(nState) << "}";
    }
    oss << "],\"edges\":[";
    bool firstEdge = true;
    for (int u = 0; u < n; ++u) {
        const std::vector<int>& nbrs = adj[static_cast<std::size_t>(u)];
        for (std::size_t k = 0; k < nbrs.size(); ++k) {
            int v = nbrs[k];
            if (v < 0 || v >= n) continue;
            if (!firstEdge) oss << ",";
            firstEdge = false;
            const char* eState = (u == current) ? "active" : "default";
            oss << "{\"from\":\"" << u << "\",\"to\":\"" << v << "\",\"state\":" << quoteStr(eState) << "}";
        }
    }
    oss << "],\"adjacencyList\":{";
    for (int u = 0; u < n; ++u) {
        if (u > 0) oss << ",";
        oss << "\"" << u << "\":[";
        const std::vector<int>& nbrs = adj[static_cast<std::size_t>(u)];
        for (std::size_t k = 0; k < nbrs.size(); ++k) {
            if (k > 0) oss << ",";
            oss << "\"" << nbrs[k] << "\"";
        }
        oss << "]";
    }
    oss << "}}";
    setSnapshot(name, oss.str());
}

template <typename W, typename Vis>
inline void captureGraph(const char* name, const std::vector<std::vector<std::pair<int, W>>>& adj, const Vis& visited, int current) {
    TraceState& st = state();
    if (st.truncated) return;
    int n = static_cast<int>(adj.size());
    if (n > MAX_GRAPH_NODES) n = MAX_GRAPH_NODES;

    std::ostringstream oss;
    oss << "{\"kind\":\"graph\",\"label\":" << quoteStr(name ? name : "graph")
        << ",\"directed\":true,\"weighted\":true,\"nodes\":[";
    for (int i = 0; i < n; ++i) {
        if (i > 0) oss << ",";
        const char* nState = (i == current) ? "active" : (isVisitedAt(visited, i) ? "visited" : "default");
        oss << "{\"id\":\"" << i << "\",\"label\":" << i << ",\"state\":" << quoteStr(nState) << "}";
    }
    oss << "],\"edges\":[";
    bool firstEdge = true;
    for (int u = 0; u < n; ++u) {
        const std::vector<std::pair<int, W>>& nbrs = adj[static_cast<std::size_t>(u)];
        for (std::size_t k = 0; k < nbrs.size(); ++k) {
            int v = nbrs[k].first;
            if (v < 0 || v >= n) continue;
            if (!firstEdge) oss << ",";
            firstEdge = false;
            const char* eState = (u == current) ? "active" : "default";
            oss << "{\"from\":\"" << u << "\",\"to\":\"" << v
                << "\",\"weight\":" << toJsonScalar(nbrs[k].second)
                << ",\"state\":" << quoteStr(eState) << "}";
        }
    }
    oss << "]}";
    setSnapshot(name, oss.str());
}

template <typename Adj, typename Vis>
inline void captureGraph(const char*, const Adj&, const Vis&, int) {
    // Fallback an toàn cho biểu diễn đồ thị không chuẩn
}

} // namespace et2100_viz

#define ET2100_VIZ_CAT_IMPL(a, b) a##b
#define ET2100_VIZ_CAT(a, b) ET2100_VIZ_CAT_IMPL(a, b)

#define VIZ_LINE(origLine) \
    ::et2100_viz::flushStep((origLine), "", "")

#define VIZ_VAR(name, val) \
    ::et2100_viz::recordVar((name), (val))

#define VIZ_SCOPE_ENTER(funcName, args) \
    ::et2100_viz::ScopeGuard ET2100_VIZ_CAT(_et2100_scope_, __LINE__)((funcName), ::et2100_viz::formatArgs(args), 0)

#define VIZ_SCOPE_ENTER_LINE(funcName, args, origLine) \
    ::et2100_viz::ScopeGuard ET2100_VIZ_CAT(_et2100_scope_, __LINE__)((funcName), ::et2100_viz::formatArgs(args), (origLine))

#define VIZ_ARR(name, arr, n, hi1, hi2) \
    ::et2100_viz::captureArray((name), (arr), (n), (hi1), (hi2), false)

#define VIZ_ARR_SWAP(name, arr, n, hi1, hi2) \
    ::et2100_viz::captureArray((name), (arr), (n), (hi1), (hi2), true)

#define VIZ_LIST(name, headPtr, activePtr) \
    ::et2100_viz::captureList((name), (headPtr), (activePtr))

#define VIZ_TREE(name, rootPtr, activePtr) \
    ::et2100_viz::captureTree((name), (rootPtr), (activePtr))

#define VIZ_STACK_QUEUE(kind, name, containerOrHead) \
    ::et2100_viz::captureStackQueue((kind), (name), (containerOrHead))

#define VIZ_GRAPH(name, adj, visited, current) \
    ::et2100_viz::captureGraph((name), (adj), (visited), (current))

#define VIZ_FLUSH_STEP(origLine, iterLabel, desc) \
    ::et2100_viz::flushStep((origLine), (iterLabel), (desc))

#endif // ET2100_VIZ_H_INCLUDED
`;

export const ET2100_VIZ_HEADER_LINE_COUNT = ET2100_VIZ_HEADER.split("\n").length;
